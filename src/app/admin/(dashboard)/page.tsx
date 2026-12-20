import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminDashboardSummary } from "@/features/admin/data/adminRepository";
import { AdminShell } from "@/features/admin/ui/AdminShell";
import { DashboardOverviewClient } from "@/features/admin/ui/DashboardOverviewClient";
import { requireAdminSession } from "@/shared/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ringkasan",
};

export default async function AdminDashboardPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const summary = await getAdminDashboardSummary();

  return (
    <AdminShell
      adminEmail={session.email}
      title="Ringkasan Panel CMS"
      description="Pantau status database Neon Postgres, penyimpanan Vercel Blob, dan akses seluruh editor konten Al-Muflihin."
    >
      <DashboardOverviewClient summary={summary} />
    </AdminShell>
  );
}
