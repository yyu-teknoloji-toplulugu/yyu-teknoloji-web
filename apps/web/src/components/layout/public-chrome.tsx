"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

interface PublicChromeProps {
  children: ReactNode;
}

export function PublicChrome({ children }: PublicChromeProps) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return <>{children}</>;
}
