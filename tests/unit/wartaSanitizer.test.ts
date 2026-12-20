import { describe, expect, it } from "vitest";
import { WARTA_MOCK } from "@/data/mock/warta.mock";
import { wartaBlocksToHtml, wartaBlocksToTiptapJson } from "@/shared/db/seed";
import { sanitizeWartaHtml } from "@/shared/lib/sanitizeWarta";
import { tiptapDocSchema } from "@/shared/validation/cmsSchemas";

const BLOB_IMAGE_URL =
  "https://xyz123.public.blob.vercel-storage.com/almuflihin/images/kegiatan.webp";

describe("wartaSanitizer", () => {
  describe("sanitizeWartaHtml", () => {
    it("preserves allowed editorial tags and enforces rel=noopener noreferrer on external links", () => {
      const clean = sanitizeWartaHtml(
        `<h2>Judul Bagian</h2><h3>Subjudul</h3><p>Teks <strong>tebal</strong> dan <em>miring</em>.<br><a href="https://almuflihin.or.id/psb">Daftar</a> atau <a href="/kontak">Kontak</a></p><ul><li>Satu</li></ul><ol><li>Dua</li></ol><blockquote><p>Kutipan</p></blockquote><hr><img src="${BLOB_IMAGE_URL}" alt="Foto Kegiatan" width="800" height="600"><img src="/images/kampus.jpg" alt="Kampus">`,
      );

      expect(clean).toContain("<h2>Judul Bagian</h2>");
      expect(clean).toContain("<h3>Subjudul</h3>");
      expect(clean).toContain("<strong>tebal</strong>");
      expect(clean).toContain("<em>miring</em>");
      expect(clean).toContain("<ul><li>Satu</li></ul>");
      expect(clean).toContain("<ol><li>Dua</li></ol>");
      expect(clean).toContain("<blockquote><p>Kutipan</p></blockquote>");
      expect(clean).toContain("<br />");
      expect(clean).toContain("<hr />");
      expect(clean).toContain(
        '<a href="https://almuflihin.or.id/psb" target="_blank" rel="noopener noreferrer">Daftar</a>',
      );
      expect(clean).toContain('<a href="/kontak">Kontak</a>');
      expect(clean).toContain(
        `<img src="${BLOB_IMAGE_URL}" alt="Foto Kegiatan" width="800" height="600" />`,
      );
      expect(clean).toContain('<img src="/images/kampus.jpg" alt="Kampus" />');
    });

    it("strips scripts, iframes, style attributes, event handlers, javascript/data URLs, protocol-relative URLs, and non-Blob external images", () => {
      const dirty = [
        '<script>alert("xss")</script>',
        '<iframe src="https://evil.com/frame"></iframe>',
        '<p style="color:red" onclick="alert(1)">Paragraf aman</p>',
        '<a href="javascript:alert(1)">Klik</a>',
        '<a href="data:text/html,<script>1</script>">Data</a>',
        '<a href="//evil.com/hijack">ProtoRel</a>',
        '<a href="/\\evil.com/hijack">Backslash</a>',
        '<img src="https://evil.com/tracker.png" alt="Evil">',
        '<img src="data:image/png;base64,AAA" alt="DataImg">',
        '<img src="//evil.com/pic.jpg" alt="ProtoImg">',
      ].join("");

      const sanitized = sanitizeWartaHtml(dirty);

      expect(sanitized).toContain("<p>Paragraf aman</p>");
      expect(sanitized).not.toContain("<script");
      expect(sanitized).not.toContain("<iframe");
      expect(sanitized).not.toContain("style=");
      expect(sanitized).not.toContain("onclick");
      expect(sanitized).not.toContain("javascript:");
      expect(sanitized).not.toContain("data:");
      expect(sanitized).not.toContain("evil.com");
      expect(sanitized).not.toContain("<img");
      expect(sanitized).not.toContain("<a ");
    });
  });

  describe("tiptapDocSchema", () => {
    it("accepts valid TipTap JSON with Blob image and safe link", () => {
      const parsed = tiptapDocSchema.safeParse({
        type: "doc",
        content: [
          {
            type: "heading",
            attrs: { level: 2 },
            content: [{ type: "text", text: "Laporan Kegiatan" }],
          },
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Baca panduan",
                marks: [
                  {
                    type: "link",
                    attrs: { href: "https://almuflihin.or.id/psb" },
                  },
                ],
              },
            ],
          },
          {
            type: "image",
            attrs: { src: BLOB_IMAGE_URL, alt: "Dokumentasi" },
          },
        ],
      });

      expect(parsed.success).toBe(true);
    });

    it("rejects malicious javascript: link marks and non-Blob image nodes", () => {
      const badLink = tiptapDocSchema.safeParse({
        type: "doc",
        content: [
          {
            type: "paragraph",
            content: [
              {
                type: "text",
                text: "Klik",
                marks: [
                  {
                    type: "link",
                    attrs: { href: "javascript:alert(1)" },
                  },
                ],
              },
            ],
          },
        ],
      });
      expect(badLink.success).toBe(false);

      const badImage = tiptapDocSchema.safeParse({
        type: "doc",
        content: [
          {
            type: "image",
            attrs: {
              src: "https://untrusted.example.com/photo.jpg",
              alt: "External",
            },
          },
        ],
      });
      expect(badImage.success).toBe(false);
    });
  });

  describe("wartaBlocksToHtml & wartaBlocksToTiptapJson", () => {
    it("preserves mock article paragraphs, headings, and quote attributions cleanly", () => {
      const article = WARTA_MOCK[0];
      expect(article).toBeDefined();
      if (!article) return;

      const html = wartaBlocksToHtml(article.body);
      const tiptapJson = wartaBlocksToTiptapJson(article.body);

      expect(html).toContain(
        "<h2>Pendidikan Kemandirian Lewat Panggung Gembira</h2>",
      );
      expect(html).toContain("<blockquote>");
      expect(html).toContain("Pimpinan Pondok Pesantren Al-Muflihin");

      const validatedDoc = tiptapDocSchema.safeParse(tiptapJson);
      expect(validatedDoc.success).toBe(true);
      if (validatedDoc.success) {
        expect(validatedDoc.data.content).toHaveLength(article.body.length);
      }
    });
  });
});
