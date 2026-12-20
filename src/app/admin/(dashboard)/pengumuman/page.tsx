import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSettings } from "@/features/admin/data/adminRepository";
import { AdminShell } from "@/features/admin/ui/AdminShell";
import { PengumumanEditor } from "@/features/admin/ui/PengumumanEditor";
import { requireAdminSession } from "@/shared/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengumuman",
};

export default async function AdminPengumumanPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const settings = await getAdminSettings("pengumuman");

  return (
    <AdminShell
      adminEmail={session.email}
      title="Pengaturan Pengumuman"
      description="Atur pita pengumuman ringkas di bagian atas situs beserta tautan dan jadwal berakhirnya (WIB)."
    >
      <PengumumanEditor initialData={settings} />
    </AdminShell>
  );
}
