import { EmailTemplateType } from "@prisma/client";

export interface RenderedEmailTemplate {
  subject: string;
  html: string;
  text: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapCorporateLayout(options: {
  title: string;
  preheader: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaUrl?: string;
  footerNote?: string;
}): string {
  const ctaBlock =
    options.ctaLabel && options.ctaUrl
      ? `
      <div style="margin:28px 0;text-align:center;">
        <a href="${escapeHtml(options.ctaUrl)}"
           style="display:inline-block;background:linear-gradient(135deg,#68F4CE 0%,#38BDF8 100%);color:#060E1C;font-weight:700;font-size:15px;text-decoration:none;padding:14px 28px;border-radius:12px;">
          ${escapeHtml(options.ctaLabel)}
        </a>
      </div>`
      : "";

  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(options.title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#060E1C;color:#F5F8FF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(options.preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#060E1C;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;background-color:#0C182B;border:1px solid #28364C;border-radius:18px;overflow:hidden;">
          <tr>
            <td style="padding:28px 28px 20px;border-bottom:1px solid #28364C;">
              <div style="display:inline-block;padding:6px 12px;border-radius:999px;border:1px solid #28364C;background-color:#060E1C;color:#68F4CE;font-size:11px;font-weight:700;letter-spacing:0.08em;">
                VAN YYÜ TEKNOLOJİ TOPLULUĞU
              </div>
              <h1 style="margin:16px 0 0;font-size:22px;line-height:1.3;color:#F5F8FF;">
                ${escapeHtml(options.title)}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;font-size:15px;line-height:1.65;color:#B2C2D6;">
              ${options.bodyHtml}
              ${ctaBlock}
              ${
                options.footerNote
                  ? `<p style="margin:20px 0 0;font-size:13px;color:#8EA3BF;">${escapeHtml(options.footerNote)}</p>`
                  : ""
              }
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px;background-color:#081222;border-top:1px solid #28364C;font-size:12px;line-height:1.5;color:#8EA3BF;">
              <strong style="color:#F5F8FF;">Birlikte Öğren. Geleceği Üret.</strong><br />
              Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderEmailTemplate(
  templateType: EmailTemplateType,
  params: {
    fullName: string;
    actionUrl?: string;
    webAppUrl: string;
  },
): RenderedEmailTemplate {
  const safeName = escapeHtml(params.fullName.trim() || "Değerli Öğrenci");
  const plainName = params.fullName.trim() || "Değerli Öğrenci";

  switch (templateType) {
    case EmailTemplateType.APPLICATION_RECEIVED: {
      const subject = "YYÜ Teknoloji Topluluğu — Başvurunuz Alındı";
      const bodyHtml = `
        <p style="margin:0 0 14px;color:#F5F8FF;">Merhaba ${safeName},</p>
        <p style="margin:0 0 14px;">Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu başvurunuz başarıyla alınmıştır.</p>
        <p style="margin:0;">Başvurunuz yönetim kurulumuz tarafından incelendikten sonra sonuç e-posta adresinize iletilecektir.</p>`;
      const text = `Merhaba ${plainName},\n\nVan Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu başvurunuz başarıyla alınmıştır.\nBaşvurunuz yönetim kurulumuz tarafından incelendikten sonra sonuç e-posta adresinize iletilecektir.\n\nBirlikte Öğren. Geleceği Üret.\nYYÜ Teknoloji Topluluğu`;
      return {
        subject,
        html: wrapCorporateLayout({
          title: "Başvurunuz Alındı",
          preheader: "YYÜ Teknoloji Topluluğu başvurunuz değerlendirmeye alındı.",
          bodyHtml,
        }),
        text,
      };
    }

    case EmailTemplateType.APPLICATION_APPROVED_ACTIVATION: {
      const subject = "YYÜ Teknoloji Topluluğuna Hoş Geldiniz!";
      const url = params.actionUrl ?? `${params.webAppUrl}/hesap-aktivasyonu`;
      const bodyHtml = `
        <p style="margin:0 0 14px;color:#F5F8FF;">Merhaba ${safeName},</p>
        <p style="margin:0 0 14px;">Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu üyelik başvurunuz <strong style="color:#68F4CE;">onaylandı</strong>.</p>
        <p style="margin:0 0 14px;">Artık etkinliklerimize katılabilir, dijital QR biletlerinizi oluşturabilir ve topluluğumuzun faaliyetlerini takip edebilirsiniz.</p>
        <p style="margin:0;">Hesabınızı etkinleştirmek ve parolanızı belirlemek için aşağıdaki butona tıklayın.</p>`;
      const text = `Merhaba ${plainName},\n\nVan Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu üyelik başvurunuz onaylandı.\n\nArtık etkinliklerimize katılabilir, dijital biletlerinizi oluşturabilir ve topluluğumuzun faaliyetlerini takip edebilirsiniz.\n\nHesabınızı etkinleştirmek ve parolanızı belirlemek için:\n${url}\n\nBu bağlantı 24 saat boyunca geçerlidir.\nBu işlemi siz talep etmediyseniz bağlantıyı kullanmayınız.\n\nBirlikte Öğren. Geleceği Üret.\nYYÜ Teknoloji Topluluğu`;
      return {
        subject,
        html: wrapCorporateLayout({
          title: "YYÜ Teknoloji Topluluğuna Hoş Geldiniz!",
          preheader: "Üyelik başvurunuz onaylandı. Hesabınızı etkinleştirin.",
          bodyHtml,
          ctaLabel: "Hesabımı Etkinleştir",
          ctaUrl: url,
          footerNote:
            "Bu bağlantı 24 saat boyunca geçerlidir. Bu işlemi siz talep etmediyseniz bağlantıyı kullanmayınız.",
        }),
        text,
      };
    }

    case EmailTemplateType.ACTIVATION_RESEND: {
      const subject = "YYÜ Teknoloji Topluluğu — Yeni Hesap Aktivasyon Bağlantınız";
      const url = params.actionUrl ?? `${params.webAppUrl}/hesap-aktivasyonu`;
      const bodyHtml = `
        <p style="margin:0 0 14px;color:#F5F8FF;">Merhaba ${safeName},</p>
        <p style="margin:0 0 14px;">Üyelik hesabınızı etkinleştirmeniz için yeni bir aktivasyon bağlantısı oluşturuldu. Önceki kullanılmamış bağlantılar güvenlik nedeniyle geçersiz kılınmıştır.</p>
        <p style="margin:0;">Parolanızı belirlemek ve hesabınızı aktifleştirmek için aşağıdaki butona tıklayın.</p>`;
      const text = `Merhaba ${plainName},\n\nYeni hesap aktivasyon bağlantınız:\n${url}\n\nBu bağlantı 24 saat boyunca geçerlidir. Önceki kullanılmamış bağlantılar geçersiz kılınmıştır.\n\nBirlikte Öğren. Geleceği Üret.\nYYÜ Teknoloji Topluluğu`;
      return {
        subject,
        html: wrapCorporateLayout({
          title: "Hesap Aktivasyon Bağlantınız",
          preheader: "Yeni tek kullanımlık aktivasyon bağlantınız hazır.",
          bodyHtml,
          ctaLabel: "Hesabımı Etkinleştir",
          ctaUrl: url,
          footerNote:
            "Bu bağlantı 24 saat boyunca geçerlidir ve tek kullanımlıktır.",
        }),
        text,
      };
    }

    case EmailTemplateType.APPLICATION_REJECTED: {
      const subject = "YYÜ Teknoloji Topluluğu — Başvuru Değerlendirme Sonucu";
      const bodyHtml = `
        <p style="margin:0 0 14px;color:#F5F8FF;">Merhaba ${safeName},</p>
        <p style="margin:0 0 14px;">Van Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu başvurunuz değerlendirilmiş olup bu dönem için olumlu sonuçlandırılamamıştır.</p>
        <p style="margin:0;">İlginiz için teşekkür eder, gelecek dönem başvurularımızda sizi yeniden aramızda görmekten memnuniyet duyarız.</p>`;
      const text = `Merhaba ${plainName},\n\nVan Yüzüncü Yıl Üniversitesi Teknoloji Topluluğu başvurunuz değerlendirilmiş olup bu dönem için olumlu sonuçlandırılamamıştır.\n\nİlginiz için teşekkür ederiz.\n\nBirlikte Öğren. Geleceği Üret.\nYYÜ Teknoloji Topluluğu`;
      return {
        subject,
        html: wrapCorporateLayout({
          title: "Başvuru Değerlendirme Sonucu",
          preheader: "Başvurunuzla ilgili bilgilendirme.",
          bodyHtml,
        }),
        text,
      };
    }

    case EmailTemplateType.PASSWORD_RESET: {
      const subject = "YYÜ Teknoloji Topluluğu — Parola Sıfırlama Talebi";
      const url = params.actionUrl ?? `${params.webAppUrl}/sifre-sifirla`;
      const bodyHtml = `
        <p style="margin:0 0 14px;color:#F5F8FF;">Merhaba ${safeName},</p>
        <p style="margin:0 0 14px;">Hesabınız için bir parola sıfırlama talebi aldık. Yeni parolanızı belirlemek için aşağıdaki butona tıklayın.</p>
        <p style="margin:0;">Bu talebi siz oluşturmadıysanız bu e-postayı güvenle dikkate almayabilirsiniz.</p>`;
      const text = `Merhaba ${plainName},\n\nParolanızı sıfırlamak için aşağıdaki bağlantıyı kullanabilirsiniz:\n${url}\n\nBu bağlantı 30 dakika boyunca geçerlidir ve tek kullanımlıktır.\n\nBirlikte Öğren. Geleceği Üret.\nYYÜ Teknoloji Topluluğu`;
      return {
        subject,
        html: wrapCorporateLayout({
          title: "Parola Sıfırlama",
          preheader: "Parolanızı sıfırlamak için tek kullanımlık bağlantı.",
          bodyHtml,
          ctaLabel: "Parolamı Sıfırla",
          ctaUrl: url,
          footerNote:
            "Bu bağlantı 30 dakika boyunca geçerlidir ve tek kullanımlıktır.",
        }),
        text,
      };
    }

    case EmailTemplateType.PASSWORD_CHANGED: {
      const subject = "YYÜ Teknoloji Topluluğu — Parolanız Değiştirildi";
      const bodyHtml = `
        <p style="margin:0 0 14px;color:#F5F8FF;">Merhaba ${safeName},</p>
        <p style="margin:0 0 14px;">Hesabınızın parolası başarıyla değiştirilmiştir. Güvenliğiniz için önceki aktif oturumlarınız sonlandırılmıştır.</p>
        <p style="margin:0;">Bu işlemi siz yapmadıysanız lütfen en kısa sürede topluluk yönetimi ile iletişime geçin.</p>`;
      const text = `Merhaba ${plainName},\n\nHesabınızın parolası başarıyla değiştirilmiştir. Güvenliğiniz için önceki oturumlar sonlandırılmıştır.\n\nBu işlemi siz yapmadıysanız topluluk yönetimi ile iletişime geçin.\n\nBirlikte Öğren. Geleceği Üret.\nYYÜ Teknoloji Topluluğu`;
      return {
        subject,
        html: wrapCorporateLayout({
          title: "Parolanız Değiştirildi",
          preheader: "Hesap güvenliği bilgilendirmesi.",
          bodyHtml,
          ctaLabel: "Üye Girişine Git",
          ctaUrl: `${params.webAppUrl}/giris`,
        }),
        text,
      };
    }

    case EmailTemplateType.MEMBERSHIP_ACTIVATED: {
      const subject = "YYÜ Teknoloji Topluluğu — Üyeliğiniz Aktifleştirildi";
      const bodyHtml = `
        <p style="margin:0 0 14px;color:#F5F8FF;">Merhaba ${safeName},</p>
        <p style="margin:0 0 14px;">Hesap aktivasyonunuz tamamlandı ve topluluk üyeliğiniz artık <strong style="color:#68F4CE;">aktif</strong>.</p>
        <p style="margin:0;">Üye girişi yaparak etkinliklere kayıt olabilir ve dijital QR biletlerinize erişebilirsiniz.</p>`;
      const text = `Merhaba ${plainName},\n\nHesap aktivasyonunuz tamamlandı ve topluluk üyeliğiniz artık aktif.\nÜye girişi: ${params.webAppUrl}/giris\n\nBirlikte Öğren. Geleceği Üret.\nYYÜ Teknoloji Topluluğu`;
      return {
        subject,
        html: wrapCorporateLayout({
          title: "Üyeliğiniz Aktifleştirildi",
          preheader: "Hesabınız aktif. Etkinliklere katılabilirsiniz.",
          bodyHtml,
          ctaLabel: "Üye Girişi Yap",
          ctaUrl: `${params.webAppUrl}/giris`,
        }),
        text,
      };
    }
  }
}
