import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="container-page py-10">
      <Suspense
        fallback={<div className="h-64 animate-pulse rounded-lg bg-fir-soft" />}
      >
        <AdminShell>{children}</AdminShell>
      </Suspense>
    </div>
  );
}

async function AdminShell({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <nav
        aria-label="Admin navigáció"
        className="mb-8 flex gap-6 border-b border-line pb-3 font-semibold text-fir"
      >
        <Link href="/admin" className="hover:underline">
          Foglalások
        </Link>
        <Link href="/admin/apartmanok" className="hover:underline">
          Apartmanok
        </Link>
      </nav>
      {children}
    </>
  );
}
