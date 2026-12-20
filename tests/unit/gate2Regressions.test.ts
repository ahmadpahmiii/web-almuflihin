import { describe, expect, it } from "vitest";
import { sanitizeHref, sanitizeMediaUrl } from "@/shared/lib/sanitizeWarta";
import {
  isValidIsoDatetime,
  normalizeWibDatetimeInput,
} from "@/shared/lib/wibDatetime";
import {
  agendaInputSchema,
  safeHrefSchema,
  safeMediaUrlSchema,
  tiptapDocSchema,
  wartaInputSchema,
} from "@/shared/validation/cmsSchemas";

describe("Gate 2 regression probes", () => {
  it("rejects ASCII control characters in relative URLs that collapse to protocol-relative //evil.com", () => {
    for (const bypass of [
      "/\t//evil.com",
      "/\n//evil.com",
      "/\r//evil.com",
      "/\t/evil.com",
    ]) {
      expect(sanitizeHref(bypass)).toBeUndefined();
      expect(sanitizeMediaUrl(bypass)).toBeUndefined();
      expect(safeHrefSchema.safeParse(bypass).success).toBe(false);
      expect(safeMediaUrlSchema.safeParse(bypass).success).toBe(false);

      const docResult = tiptapDocSchema.safeParse({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Tautan",
                marks: [{ type: "link", attrs: { href: bypass } }],
              },
            ],
          },
        ],
      });
      expect(docResult.success).toBe(false);
    }
  });

  it("rejects non-existent calendar dates in WIB datetime normalization and collection schemas", () => {
    for (const invalidDatetime of [
      "2027-02-29T08:00",
      "2027-02-30T08:00",
      "2027-04-31T10:00",
      "2027-02-30",
    ]) {
      expect(normalizeWibDatetimeInput(invalidDatetime)).toBe("");
    }

    expect(isValidIsoDatetime("2027-02-30T08:00:00+07:00")).toBe(false);
    expect(isValidIsoDatetime("2027-02-29T08:00:00+07:00")).toBe(false);
    expect(isValidIsoDatetime("2027-04-31T10:00:00+07:00")).toBe(false);

    const agendaRes = agendaInputSchema.safeParse({
      title: "Agenda Tanggal Tidak Valid",
      slug: "agenda-tanggal-tidak-valid",
      category: "Akademik",
      startDate: "2027-02-30T08:00",
      location: "Aula Utama",
      summary: "Ringkasan agenda dengan tanggal kalender tidak valid.",
    });
    expect(agendaRes.success).toBe(false);

    const wartaRes = wartaInputSchema.safeParse({
      title: "Warta Tanggal Tidak Valid",
      slug: "warta-tanggal-tidak-valid",
      category: "Pengumuman",
      publishedAt: "2027-02-30T08:00",
      authorName: "Humas Al-Muflihin",
      readingTimeMinutes: 2,
      excerpt: "Ringkasan warta dengan tanggal kalender tidak valid.",
      coverMedia: {
        shotId: "WARTA-01",
        aspectRatio: "16:9",
        subject: "Dokumentasi kegiatan pondok pesantren.",
        alt: "Dokumentasi kegiatan pondok",
        imageUrl: "/images/kampus.jpg",
      },
      bodyHtml: "<p>Isi berita uji coba.</p>",
    });
    expect(wartaRes.success).toBe(false);
  });

  it("rejects or strips arbitrary attrs injection on TipTap paragraph/bulletList nodes and non-numeric image dimensions", () => {
    const paragraphWithInjectedAttrs = tiptapDocSchema.safeParse(
      {
        type: "doc",
        content: [
          {
            type: "paragraph",
            attrs: { onclick: "alert(1)", style: "color:red" },
            content: [{ type: "text", text: "Paragraf uji" }],
          },
        ],
      },
      { jitless: true },
    );

    expect(
      paragraphWithInjectedAttrs.success &&
        "attrs" in (paragraphWithInjectedAttrs.data.content[0] ?? {}),
    ).toBe(false);

    const bulletListWithInjectedAttrs = tiptapDocSchema.safeParse(
      {
        type: "doc",
        content: [
          {
            type: "bulletList",
            attrs: { onclick: "alert(1)" },
            content: [
              {
                type: "listItem",
                content: [
                  {
                    type: "paragraph",
                    content: [{ type: "text", text: "Poin daftar" }],
                  },
                ],
              },
            ],
          },
        ],
      },
      { jitless: true },
    );

    expect(
      bulletListWithInjectedAttrs.success &&
        "attrs" in (bulletListWithInjectedAttrs.data.content[0] ?? {}),
    ).toBe(false);

    const imageWithUnsafeDimensions = tiptapDocSchema.safeParse(
      {
        type: "doc",
        content: [
          {
            type: "image",
            attrs: {
              src: "/images/kampus.jpg",
              alt: "Kampus",
              width: '100" onerror="alert(1)',
              height: "auto;expression(alert(1))",
            },
          },
        ],
      },
      { jitless: true },
    );

    const imageNode = imageWithUnsafeDimensions.success
      ? (imageWithUnsafeDimensions.data.content[0] as {
          attrs?: { width?: unknown; height?: unknown };
        })
      : undefined;

    expect(
      imageWithUnsafeDimensions.success &&
        imageNode?.attrs?.width !== undefined &&
        imageNode?.attrs?.width !== null,
    ).toBe(false);
    expect(
      imageWithUnsafeDimensions.success &&
        imageNode?.attrs?.height !== undefined &&
        imageNode?.attrs?.height !== null,
    ).toBe(false);
  });
});
