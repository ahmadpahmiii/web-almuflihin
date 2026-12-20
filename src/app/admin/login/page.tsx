import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminSystemStatus } from "@/features/admin/data/adminRepository";
import { AdminLoginForm } from "@/features/admin/ui/AdminLoginForm";
import { requireAdminSession } from "@/shared/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Masuk Admin",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminLoginPage() {
  const session = await requireAdminSession();
  if (session) {
    redirect("/admin");
  }

  const status = getAdminSystemStatus();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-4 py-12">
      <AdminLoginForm
        adminConfigured={status.adminConfigured}
        dbConfigured={status.dbConfigured}
      />
    </main>
  );
}
