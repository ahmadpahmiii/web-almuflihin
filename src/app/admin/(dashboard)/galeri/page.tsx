import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listAdminGaleri } from "@/features/admin/data/adminRepository";
import { AdminShell } from "@/features/admin/ui/AdminShell";
import { GaleriManager } from "@/features/admin/ui/GaleriManager";
import { requireAdminSession } from "@/shared/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Galeri",
};

export default async function AdminGaleriPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const galeriData = await listAdminGaleri();

  return (
    <AdminShell
      adminEmail={session.email}
      title="Kelola Galeri Foto & Video"
      description="Atur album foto kegiatan pesantren serta dokumentasi video YouTube dengan poster thumbnail aman."
    >
      <GaleriManager
        initialItems={galeriData.items}
        dbConfigured={galeriData.dbConfigured}
        mockCount={galeriData.mockCount}
      />
    </AdminShell>
  );
}
