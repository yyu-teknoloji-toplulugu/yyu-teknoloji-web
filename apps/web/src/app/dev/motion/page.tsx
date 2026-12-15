import { notFound } from "next/navigation";
import { DevMotionPreview } from "@/components/motion/dev-motion-preview";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  if (process.env.NODE_ENV === "production") {
    return { title: "Bulunamadı" };
  }
  return { title: "Motion Önizleme (Dev)" };
}

export default function DevMotionPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <DevMotionPreview />;
}
