import type { ReactNode } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader variant="admin" />
      {children}
      <SiteFooter />
    </>
  );
}
