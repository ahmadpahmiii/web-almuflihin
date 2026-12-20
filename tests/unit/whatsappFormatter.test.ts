import { describe, expect, it } from "vitest";
import {
  buildPsbWhatsappMessage,
  buildPsbWhatsappUrl,
  sanitizeWhatsappNumber,
} from "@/shared/lib/formatters";

const sampleInput = {
  studentName: "Aisyah Nabila & Putri",
  gender: "Putri" as const,
  educationLevel: "MA / Kelas 4 TMI (Lulusan SMP/MTs)",
  originSchool: "MTs Negeri 1 Cirebon",
  city: "Kab. Cirebon",
  guardianName: "Hj. Siti Rahmawati",
};

describe("WhatsApp formatter utilities", () => {
  it("sanitizes phone numbers and converts leading 0 to 62", () => {
    expect(sanitizeWhatsappNumber("+62 821-2027-5420")).toBe("6282120275420");
    expect(sanitizeWhatsappNumber("0821-2027-5420")).toBe("6282120275420");
    expect(sanitizeWhatsappNumber("6282120275420")).toBe("6282120275420");
  });

  it("builds exact PSB message template with zero em-dashes and zero emojis", () => {
    const message = buildPsbWhatsappMessage(sampleInput, "2027/2028");

    expect(message).toContain("Assalamu'alaikum Wr. Wb.");
    expect(message).toContain("Tahun Ajaran 2027/2028:");
    expect(message).toContain("- Nama Calon Santri: Aisyah Nabila & Putri");
    expect(message).toContain("- Jenis Kelamin: Putri");
    expect(message).toContain(
      "- Jenjang Tujuan: MA / Kelas 4 TMI (Lulusan SMP/MTs)",
    );
    expect(message).toContain("- Asal Sekolah: MTs Negeri 1 Cirebon");
    expect(message).toContain("- Kota/Kabupaten: Kab. Cirebon");
    expect(message).toContain("- Nama Orang Tua/Wali: Hj. Siti Rahmawati");
    expect(message).not.toContain("—");
    expect(message).not.toMatch(/[\u{1F300}-\u{1FAFF}]/u);
  });

  it("encodes newlines and special characters safely in wa.me URL", () => {
    const url = buildPsbWhatsappUrl(
      "+62 821-2027-5420",
      sampleInput,
      "2027/2028",
    );

    expect(url.startsWith("https://wa.me/6282120275420?text=")).toBe(true);
    const queryText = url.split("?text=")[1] ?? "";
    expect(queryText).toContain("%0A");
    expect(queryText).toContain("%26");
    expect(decodeURIComponent(queryText)).toBe(
      buildPsbWhatsappMessage(sampleInput, "2027/2028"),
    );
  });
});
