import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSettings } from "@/features/admin/data/adminRepository";
import { AdminShell } from "@/features/admin/ui/AdminShell";
import { PendidikanEditor } from "@/features/admin/ui/PendidikanEditor";
import { requireAdminSession } from "@/shared/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pendidikan TMI",
};

export default async function AdminPendidikanPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const settings = await getAdminSettings("pendidikan");

  return (
    <AdminShell
      adminEmail={session.email}
      title="Pengaturan Pendidikan TMI"
      description="Kelola jenjang TMI, 4 pilar pendidikan, 18 program unggulan, kegiatan ekstrakurikuler, dan jadwal harian santri."
    >
      <PendidikanEditor initialData={settings} />
    </AdminShell>
  );
}
