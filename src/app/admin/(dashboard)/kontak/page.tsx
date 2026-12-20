import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSettings } from "@/features/admin/data/adminRepository";
import { AdminShell } from "@/features/admin/ui/AdminShell";
import { KontakEditor } from "@/features/admin/ui/KontakEditor";
import { requireAdminSession } from "@/shared/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kontak & FAQ",
};

export default async function AdminKontakPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const settings = await getAdminSettings("kontak");

  return (
    <AdminShell
      adminEmail={session.email}
      title="Pengaturan Kontak & FAQ"
      description="Kelola alamat kampus, jam layanan, Google Maps embed, tautan media sosial, dan tanya jawab wali santri."
    >
      <KontakEditor initialData={settings} />
    </AdminShell>
  );
}
