import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listAdminPrestasi } from "@/features/admin/data/adminRepository";
import { AdminShell } from "@/features/admin/ui/AdminShell";
import { PrestasiManager } from "@/features/admin/ui/PrestasiManager";
import { requireAdminSession } from "@/shared/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prestasi",
};

export default async function AdminPrestasiPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const prestasiData = await listAdminPrestasi();

  return (
    <AdminShell
      adminEmail={session.email}
      title="Kelola Prestasi Santri & Guru"
      description="Catat capaian akademik, keagamaan, bahasa, dan olahraga santri maupun dewan guru Al-Muflihin."
    >
      <PrestasiManager
        initialItems={prestasiData.items}
        dbConfigured={prestasiData.dbConfigured}
        mockCount={prestasiData.mockCount}
      />
    </AdminShell>
  );
}
