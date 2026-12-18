import { formatIstanbulDateRange } from "@/lib/api/admin-events";
import { ApiClientError } from "@/lib/api/client";
import {
  fetchMyRegistrations,
  type MemberRegistrationItem,
} from "@/lib/api/member-registrations";
import {
  buildSafeTicketFilename,
  drawQrMatrixOnCanvas,
  generateValidatedQrMatrix,
  type QrMatrixData,
} from "@/lib/tickets/qr-matrix";

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  try {
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  } finally {
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }
}

export async function verifyLiveTicketForExport(options: {
  accessToken?: string | null;
  registrationId: string;
  eventId: string;
}): Promise<
  | { ok: true; registration: MemberRegistrationItem; qr: QrMatrixData }
  | { ok: false; message: string }
> {
  if (!options.accessToken) {
    return {
      ok: false,
      message: "Oturumunuz sona erdi. İndirmek için tekrar giriş yapın.",
    };
  }

  let latestList: MemberRegistrationItem[];
  try {
    latestList = await fetchMyRegistrations(options.accessToken);
  } catch (err) {
    if (err instanceof ApiClientError && err.statusCode === 401) {
      return {
        ok: false,
        message: "Oturumunuz sona erdi. Lütfen tekrar giriş yapın.",
      };
    }
    return {
      ok: false,
      message:
        "Güncel bilet durumu doğrulanamadı. Bağlantınızı kontrol edip tekrar deneyin.",
    };
  }

  const latest = latestList.find((r) => r.id === options.registrationId);
  if (!latest) {
    return {
      ok: false,
      message: "Bu bilet kaydına artık erişilemiyor.",
    };
  }

  if (latest.status === "ATTENDED") {
    return {
      ok: false,
      message: "Katılım sağlanmış biletler dışa aktarılamaz.",
    };
  }

  if (latest.status === "CANCELLED") {
    return {
      ok: false,
      message: "İptal edilmiş biletler dışa aktarılamaz.",
    };
  }

  const eventStatus = latest.event?.status;
  if (eventStatus === "COMPLETED") {
    return {
      ok: false,
      message: "Sona ermiş etkinliklerin biletleri dışa aktarılamaz.",
    };
  }

  if (eventStatus === "CANCELLED") {
    return {
      ok: false,
      message: "İptal edilen etkinliklerin biletleri dışa aktarılamaz.",
    };
  }

  if (
    latest.status !== "REGISTERED" ||
    (eventStatus !== "UPCOMING" && eventStatus !== "ONGOING")
  ) {
    return {
      ok: false,
      message: "Bilet durumu doğrulanamadığı için indirme devre dışı.",
    };
  }

  const targetEventId = latest.eventId ?? latest.event?.id ?? options.eventId;
  const qr = generateValidatedQrMatrix(latest.qrPayload, targetEventId);
  if (!qr) {
    return {
      ok: false,
      message: "Bilet kodu doğrulanamadı. İndirme işlemi engellendi.",
    };
  }

  return { ok: true, registration: latest, qr };
}

export async function exportTicketAsPng(options: {
  registration: MemberRegistrationItem;
  attendeeName?: string | null;
  qr: QrMatrixData;
}): Promise<void> {
  const { registration, attendeeName, qr } = options;
  const eventTitle = registration.event?.title ?? "Topluluk Etkinliği";
  const location = registration.event?.location ?? "Belirtilmedi";
  const dateRange = registration.event?.startsAt
    ? formatIstanbulDateRange(
        registration.event.startsAt,
        registration.event.endsAt ?? null,
      )
    : null;
  const shortRef = registration.id.slice(0, 8).toUpperCase();

  const width = 1080;
  const height = 1600;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Tarayıcı görsel oluşturma alanını başlatamadı.");
  }

  try {
    // Arka plan: Kampüs Gece
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, "#0C182B");
    bgGrad.addColorStop(1, "#060E1C");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Dış çerçeve
    ctx.strokeStyle = "#28364C";
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, width - 96, height - 96);

    // Üst kurumsal başlık
    ctx.fillStyle = "#68F4CE";
    ctx.font = "700 24px Inter, system-ui, sans-serif";
    ctx.fillText("VAN YYÜ TEKNOLOJİ TOPLULUĞU", 96, 128);

    ctx.fillStyle = "#38BDF8";
    ctx.font = "600 20px monospace";
    ctx.fillText("DİJİTAL ETKİNLİK BİLETİ", 96, 168);

    // Durum rozeti
    ctx.fillStyle = "rgba(104, 244, 206, 0.14)";
    ctx.fillRect(760, 102, 220, 48);
    ctx.strokeStyle = "#68F4CE";
    ctx.lineWidth = 2;
    ctx.strokeRect(760, 102, 220, 48);
    ctx.fillStyle = "#68F4CE";
    ctx.font = "700 20px Inter, system-ui, sans-serif";
    ctx.fillText("AKTİF BİLET", 802, 134);

    // Etkinlik başlığı
    ctx.fillStyle = "#F5F8FF";
    ctx.font = "700 44px Inter, system-ui, sans-serif";
    const titleLines = wrapTextLines(ctx, eventTitle, width - 192, 3);
    let y = 260;
    for (const line of titleLines) {
      ctx.fillText(line, 96, y);
      y += 58;
    }

    // Bilgi kutusu
    y += 24;
    const infoBoxTop = y;
    ctx.fillStyle = "rgba(6, 14, 28, 0.78)";
    ctx.fillRect(96, infoBoxTop, width - 192, 320);
    ctx.strokeStyle = "#28364C";
    ctx.lineWidth = 2;
    ctx.strokeRect(96, infoBoxTop, width - 192, 320);

    let infoY = infoBoxTop + 56;
    if (attendeeName) {
      ctx.fillStyle = "#B2C2D6";
      ctx.font = "500 20px Inter, system-ui, sans-serif";
      ctx.fillText("Katılımcı", 132, infoY);
      ctx.fillStyle = "#F5F8FF";
      ctx.font = "700 26px Inter, system-ui, sans-serif";
      ctx.fillText(attendeeName.slice(0, 42), 132, infoY + 34);
    }

    ctx.fillStyle = "#B2C2D6";
    ctx.font = "500 20px Inter, system-ui, sans-serif";
    ctx.fillText("Kayıt Referansı", 700, infoY);
    ctx.fillStyle = "#38BDF8";
    ctx.font = "700 26px monospace";
    ctx.fillText(`#${shortRef}`, 700, infoY + 34);

    infoY += 96;
    if (dateRange) {
      ctx.fillStyle = "#B2C2D6";
      ctx.font = "500 20px Inter, system-ui, sans-serif";
      ctx.fillText("Tarih & Saat", 132, infoY);
      ctx.fillStyle = "#F5F8FF";
      ctx.font = "600 24px Inter, system-ui, sans-serif";
      ctx.fillText(`${dateRange.dateText} · ${dateRange.timeText}`, 132, infoY + 34);
      infoY += 90;
    }

    ctx.fillStyle = "#B2C2D6";
    ctx.font = "500 20px Inter, system-ui, sans-serif";
    ctx.fillText("Konum", 132, infoY);
    ctx.fillStyle = "#F5F8FF";
    ctx.font = "600 24px Inter, system-ui, sans-serif";
    const locLines = wrapTextLines(ctx, location, width - 264, 2);
    ctx.fillText(locLines[0] ?? location, 132, infoY + 34);

    // Kesikli bilet ayırıcı
    const dividerY = 860;
    ctx.save();
    ctx.setLineDash([14, 12]);
    ctx.strokeStyle = "#28364C";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(96, dividerY);
    ctx.lineTo(width - 96, dividerY);
    ctx.stroke();
    ctx.restore();

    // QR Kod (tam sayı modül ölçeklendirmeli beyaz zemin + siyah modüller)
    const qrBoxSize = 520;
    const qrX = Math.round((width - qrBoxSize) / 2);
    const qrY = 920;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(qrX - 18, qrY - 18, qrBoxSize + 36, qrBoxSize + 36);
    drawQrMatrixOnCanvas(ctx, qr, qrX, qrY, qrBoxSize);

    // Alt bilgilendirme
    ctx.fillStyle = "#F5F8FF";
    ctx.font = "600 24px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Girişte bu QR kodu görevliye gösteriniz.", width / 2, 1495);

    ctx.fillStyle = "#B2C2D6";
    ctx.font = "400 18px Inter, system-ui, sans-serif";
    ctx.fillText(
      "Bu bilet kişiye özeldir. QR kodunuzu başkalarıyla paylaşmayınız.",
      width / 2,
      1535,
    );

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("PNG dosyası üretilemedi."))),
        "image/png",
      );
    });

    triggerBlobDownload(blob, buildSafeTicketFilename(eventTitle, "png"));
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

export async function exportTicketAsPdf(options: {
  registration: MemberRegistrationItem;
  attendeeName?: string | null;
  qr: QrMatrixData;
}): Promise<void> {
  const { registration, attendeeName, qr } = options;
  const eventTitle = registration.event?.title ?? "Topluluk Etkinliği";
  const location = registration.event?.location ?? "Belirtilmedi";
  const dateRange = registration.event?.startsAt
    ? formatIstanbulDateRange(
        registration.event.startsAt,
        registration.event.endsAt ?? null,
      )
    : null;
  const shortRef = registration.id.slice(0, 8).toUpperCase();

  // Baskıya uygun A4 (150 DPI) beyaz zeminli yüksek netlikli tuval
  const width = 1240;
  const height = 1754;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("PDF oluşturma alanı başlatılamadı.");
  }

  try {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, width, height);

    // İnce kurumsal çerçeve
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 3;
    ctx.strokeRect(72, 72, width - 144, height - 144);

    // Üst şerit
    ctx.fillStyle = "#0F172A";
    ctx.font = "700 26px Inter, system-ui, sans-serif";
    ctx.fillText("VAN YYÜ TEKNOLOJİ TOPLULUĞU", 120, 155);

    ctx.fillStyle = "#0284C7";
    ctx.font = "600 20px monospace";
    ctx.fillText("DİJİTAL ETKİNLİK BİLETİ · A4 BASKI KOPYASI", 120, 195);

    // Başlık
    ctx.fillStyle = "#0F172A";
    ctx.font = "700 44px Inter, system-ui, sans-serif";
    const titleLines = wrapTextLines(ctx, eventTitle, width - 240, 3);
    let y = 290;
    for (const line of titleLines) {
      ctx.fillText(line, 120, y);
      y += 58;
    }

    // Bilgi Alanı
    y += 24;
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 2;
    ctx.strokeRect(120, y, width - 240, 310);

    let infoY = y + 54;
    if (attendeeName) {
      ctx.fillStyle = "#475569";
      ctx.font = "500 20px Inter, system-ui, sans-serif";
      ctx.fillText("Katılımcı", 156, infoY);
      ctx.fillStyle = "#0F172A";
      ctx.font = "700 26px Inter, system-ui, sans-serif";
      ctx.fillText(attendeeName.slice(0, 42), 156, infoY + 34);
    }

    ctx.fillStyle = "#475569";
    ctx.font = "500 20px Inter, system-ui, sans-serif";
    ctx.fillText("Kayıt Referansı", 820, infoY);
    ctx.fillStyle = "#0284C7";
    ctx.font = "700 26px monospace";
    ctx.fillText(`#${shortRef}`, 820, infoY + 34);

    infoY += 96;
    if (dateRange) {
      ctx.fillStyle = "#475569";
      ctx.font = "500 20px Inter, system-ui, sans-serif";
      ctx.fillText("Tarih & Saat", 156, infoY);
      ctx.fillStyle = "#0F172A";
      ctx.font = "600 24px Inter, system-ui, sans-serif";
      ctx.fillText(`${dateRange.dateText} · ${dateRange.timeText}`, 156, infoY + 34);
      infoY += 90;
    }

    ctx.fillStyle = "#475569";
    ctx.font = "500 20px Inter, system-ui, sans-serif";
    ctx.fillText("Konum", 156, infoY);
    ctx.fillStyle = "#0F172A";
    ctx.font = "600 24px Inter, system-ui, sans-serif";
    const locLines = wrapTextLines(ctx, location, width - 312, 2);
    ctx.fillText(locLines[0] ?? location, 156, infoY + 34);

    // Kesikli ayırıcı
    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = "#94A3B8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(120, 910);
    ctx.lineTo(width - 120, 910);
    ctx.stroke();
    ctx.restore();

    // QR Kod
    const qrSize = 540;
    const qrX = Math.round((width - qrSize) / 2);
    const qrY = 980;
    ctx.strokeStyle = "#CBD5E1";
    ctx.lineWidth = 2;
    ctx.strokeRect(qrX - 16, qrY - 16, qrSize + 32, qrSize + 32);
    drawQrMatrixOnCanvas(ctx, qr, qrX, qrY, qrSize);

    ctx.fillStyle = "#0F172A";
    ctx.font = "600 24px Inter, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Girişte bu QR kodu görevliye gösteriniz.", width / 2, 1590);

    ctx.fillStyle = "#475569";
    ctx.font = "400 18px Inter, system-ui, sans-serif";
    ctx.fillText(
      "Bu bilet kişiye özeldir. QR kodunuzu başkalarıyla paylaşmayınız.",
      width / 2,
      1635,
    );

    const dataUrl = canvas.toDataURL("image/png");
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
      compress: true,
    });

    doc.setProperties({
      title: "Van YYÜ Teknoloji Topluluğu — Etkinlik Bileti",
    });
    doc.addImage(dataUrl, "PNG", 0, 0, 210, 297);
    doc.save(buildSafeTicketFilename(eventTitle, "pdf"));
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
