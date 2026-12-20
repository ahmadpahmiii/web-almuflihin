import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listAdminWarta } from "@/features/admin/data/adminRepository";
import { AdminShell } from "@/features/admin/ui/AdminShell";
import { WartaManager } from "@/features/admin/ui/WartaManager";
import { requireAdminSession } from "@/shared/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Warta",
};

export default async function AdminWartaPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const wartaData = await listAdminWarta();

  return (
    <AdminShell
      adminEmail={session.email}
      title="Kelola Warta & Berita"
      description="Buat, sunting, dan publikasikan artikel berita pesantren lengkap dengan format TipTap dan foto sampul Vercel Blob."
    >
      <WartaManager
        initialItems={wartaData.items}
        dbConfigured={wartaData.dbConfigured}
        mockCount={wartaData.mockCount}
      />
    </AdminShell>
  );
}
