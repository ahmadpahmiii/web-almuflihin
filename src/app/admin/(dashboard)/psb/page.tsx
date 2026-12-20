import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSettings } from "@/features/admin/data/adminRepository";
import { AdminShell } from "@/features/admin/ui/AdminShell";
import { PsbEditor } from "@/features/admin/ui/PsbEditor";
import { requireAdminSession } from "@/shared/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pengaturan PSB",
};

export default async function AdminPsbPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const settings = await getAdminSettings("psb");

  return (
    <AdminShell
      adminEmail={session.email}
      title="Pengaturan Penerimaan Santri Baru (PSB)"
      description="Kelola tahun ajaran, gelombang pendaftaran, rincian biaya, persyaratan, brosur PDF/PNG, dan nomor WhatsApp Panitia PSB."
    >
      <PsbEditor initialData={settings} />
    </AdminShell>
  );
}
