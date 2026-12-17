import { notFound } from "next/navigation";
import { DevQrScannerPreview } from "@/components/admin/checkin/dev-qr-scanner-preview";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  if (process.env.NODE_ENV === "production") {
    return { title: "Bulunamadı" };
  }
  return { title: "QR Tarayıcı Tasarım Önizlemesi (Dev)" };
}

export default function DevQrScannerPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <DevQrScannerPreview />;
}
