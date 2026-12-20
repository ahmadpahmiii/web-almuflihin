import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { listAdminAgenda } from "@/features/admin/data/adminRepository";
import { AdminShell } from "@/features/admin/ui/AdminShell";
import { AgendaManager } from "@/features/admin/ui/AgendaManager";
import { requireAdminSession } from "@/shared/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Agenda",
};

export default async function AdminAgendaPage() {
  const session = await requireAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const agendaData = await listAdminAgenda();

  return (
    <AdminShell
      adminEmail={session.email}
      title="Kelola Agenda Pesantren"
      description="Atur jadwal kegiatan akademik, PSB, OSAM, dan peringatan hari besar Islam berdasarkan waktu WIB."
    >
      <AgendaManager
        initialItems={agendaData.items}
        dbConfigured={agendaData.dbConfigured}
        mockCount={agendaData.mockCount}
      />
    </AdminShell>
  );
}
