import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminAuthProvider } from "@/components/admin/admin-auth-provider";
import "./admin-theme.css";

export const metadata: Metadata = {
  title: "Yönetim Paneli | YYÜ Teknoloji Topluluğu",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <div className="yyu-admin-shell min-h-screen">
      <AdminAuthProvider>{children}</AdminAuthProvider>
    </div>
  );
}
