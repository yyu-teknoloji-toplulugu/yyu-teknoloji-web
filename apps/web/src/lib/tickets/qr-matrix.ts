import {
  BarcodeFormat,
  EncodeHintType,
  QRCodeWriter,
} from "@zxing/library";
import { validateDecodedQrStructure } from "@/lib/checkin/qr-format";

export interface QrMatrixData {
  width: number;
  height: number;
  modules: boolean[][];
}

export function generateValidatedQrMatrix(
  qrPayload: string | null | undefined,
  eventId: string,
): QrMatrixData | null {
  const trimmed = qrPayload?.trim() ?? "";
  if (!trimmed || !eventId) return null;

  const validation = validateDecodedQrStructure(trimmed, eventId);
  if (!validation.valid) {
    return null;
  }

  try {
    const writer = new QRCodeWriter();
    const hints = new Map<EncodeHintType, unknown>();
    hints.set(EncodeHintType.MARGIN, 4);
    hints.set(EncodeHintType.ERROR_CORRECTION, "M");

    const matrix = writer.encode(trimmed, BarcodeFormat.QR_CODE, 0, 0, hints);
    const width = matrix.getWidth();
    const height = matrix.getHeight();
    const modules: boolean[][] = [];

    for (let y = 0; y < height; y++) {
      const row: boolean[] = [];
      for (let x = 0; x < width; x++) {
        row.push(Boolean(matrix.get(x, y)));
      }
      modules.push(row);
    }

    return { width, height, modules };
  } catch {
    return null;
  }
}

export function drawQrMatrixOnCanvas(
  ctx: CanvasRenderingContext2D,
  qr: QrMatrixData,
  x: number,
  y: number,
  targetSizePx: number,
): void {
  // Tam sayı modül ölçeklendirmesi ile keskin kenarlar
  const moduleSize = Math.max(1, Math.floor(targetSizePx / qr.width));
  const actualSize = moduleSize * qr.width;
  const startX = Math.round(x + (targetSizePx - actualSize) / 2);
  const startY = Math.round(y + (targetSizePx - actualSize) / 2);

  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(x, y, targetSizePx, targetSizePx);

  ctx.fillStyle = "#000000";
  for (let row = 0; row < qr.height; row++) {
    for (let col = 0; col < qr.width; col++) {
      if (qr.modules[row][col]) {
        ctx.fillRect(
          startX + col * moduleSize,
          startY + row * moduleSize,
          moduleSize,
          moduleSize,
        );
      }
    }
  }
}

const TR_CHAR_MAP: Record<string, string> = {
  ç: "c",
  Ç: "c",
  ğ: "g",
  Ğ: "g",
  ı: "i",
  İ: "i",
  ö: "o",
  Ö: "o",
  ş: "s",
  Ş: "s",
  ü: "u",
  Ü: "u",
};

export function buildSafeTicketFilename(
  eventTitle: string,
  extension: "png" | "pdf",
): string {
  const slug = eventTitle
    .split("")
    .map((c) => TR_CHAR_MAP[c] ?? c)
    .join("")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

  return `yyu-etkinlik-bileti-${slug || "etkinlik"}.${extension}`;
}
