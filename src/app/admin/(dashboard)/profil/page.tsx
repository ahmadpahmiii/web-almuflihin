import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSettings } from "@/features/admin/data/adminRepository";
import { AdminShell } from "@/features/admin/ui/AdminShell";
import { ProfilEditor } from "@/features/admin/ui/ProfilEditor";
import { requireAdminSession } from "@/shared/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Profil & Tur Kampus",
};

export default async function AdminProfilPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const settings = await getAdminSettings("profil");

  return (
    <AdminShell
      adminEmail={session.email}
      title="Pengaturan Profil & Tur Kampus"
      description="Kelola identitas pondok, statistik utama, 4 bab Tur Kampus 24 Jam, sejarah, Panca Jiwa, pimpinan, dan fasilitas."
    >
      <ProfilEditor initialData={settings} />
    </AdminShell>
  );
}
