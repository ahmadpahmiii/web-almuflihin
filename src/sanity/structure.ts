import type { StructureResolver } from "sanity/structure";

const SINGLETON_TYPES = new Set([
  "profilPesantren",
  "pengaturanPsb",
  "pengumuman",
]);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Meja Kerja Konten Al-Muflihin")
    .items([
      S.listItem()
        .title("Pengaturan Utama")
        .id("pengaturan-utama")
        .child(
          S.list()
            .title("Pengaturan Utama")
            .items([
              S.listItem()
                .title("Profil, Tur Kampus & FAQ")
                .id("profilPesantren")
                .child(
                  S.document()
                    .schemaType("profilPesantren")
                    .documentId("profilPesantren"),
                ),
              S.listItem()
                .title("Pengaturan PSB")
                .id("pengaturanPsb")
                .child(
                  S.document()
                    .schemaType("pengaturanPsb")
                    .documentId("pengaturanPsb"),
                ),
              S.listItem()
                .title("Banner Pengumuman Penting")
                .id("pengumuman")
                .child(
                  S.document()
                    .schemaType("pengumuman")
                    .documentId("pengumuman"),
                ),
            ]),
        ),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) => !SINGLETON_TYPES.has(listItem.getId() ?? ""),
      ),
    ]);
