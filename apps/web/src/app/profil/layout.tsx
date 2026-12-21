import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Profilim",
  description:
    "Van YYÜ Teknoloji Topluluğu üye profili, üyelik durumu ve geçmiş etkinlik özeti.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return children;
}
