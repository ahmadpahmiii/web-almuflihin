import { seedAllCmsData } from "./seed";

function loadLocalEnv() {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // Abaikan bila .env.local tidak ada (misalnya saat env sudah disuntikkan shell)
  }
}

async function main() {
  loadLocalEnv();
  const result = await seedAllCmsData();
  console.log(
    `[db:seed] Berhasil memastikan data awal CMS: warta=${result.wartaCount}, agenda=${result.agendaCount}, prestasi=${result.prestasiCount}, galeri=${result.galeriCount}, pengaturan=${result.settingsCount}`,
  );
}

main().catch((error) => {
  console.error("[db:seed] Gagal menjalankan seed data CMS:", error);
  process.exit(1);
});
