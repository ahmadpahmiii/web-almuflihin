export const WIB_TIMEZONE = "Asia/Jakarta";

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function toWibDate(isoDate: string, endOfDayIfDateOnly = false): Date {
  if (DATE_ONLY_PATTERN.test(isoDate)) {
    const timeSuffix = endOfDayIfDateOnly
      ? "T23:59:59.999+07:00"
      : "T00:00:00+07:00";
    return new Date(`${isoDate}${timeSuffix}`);
  }
  return new Date(isoDate);
}

export function formatWibDate(isoDate: string): string {
  const date = toWibDate(isoDate);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB_TIMEZONE,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

export function formatWibShortDate(isoDate: string): string {
  const date = toWibDate(isoDate);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB_TIMEZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatWibTime(isoDate: string): string {
  const date = toWibDate(isoDate);
  const formatted = new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date);
  return `${formatted.replace(":", ".")} WIB`;
}

export function formatWibDateTime(isoDate: string): string {
  return `${formatWibShortDate(isoDate)}, ${formatWibTime(isoDate)}`;
}

export function getWibDateParts(isoDate: string): {
  day: string;
  monthShort: string;
  year: string;
} {
  const date = toWibDate(isoDate);
  const parts = new Intl.DateTimeFormat("id-ID", {
    timeZone: WIB_TIMEZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).formatToParts(date);

  const day = parts.find((part) => part.type === "day")?.value ?? "";
  const monthShort = parts.find((part) => part.type === "month")?.value ?? "";
  const year = parts.find((part) => part.type === "year")?.value ?? "";

  return { day, monthShort, year };
}

export interface AgendaDateLike {
  startDate: string;
  endDate?: string;
}

export function splitAgendaByWib<T extends AgendaDateLike>(
  items: readonly T[],
  now: Date = new Date(),
): { upcoming: T[]; past: T[] } {
  const nowMs = now.getTime();
  const upcoming: T[] = [];
  const past: T[] = [];

  for (const item of items) {
    const cutoffIso = item.endDate ?? item.startDate;
    const cutoffMs = toWibDate(cutoffIso, true).getTime();

    if (cutoffMs >= nowMs) {
      upcoming.push(item);
    } else {
      past.push(item);
    }
  }

  upcoming.sort(
    (a, b) =>
      toWibDate(a.startDate).getTime() - toWibDate(b.startDate).getTime(),
  );
  past.sort(
    (a, b) =>
      toWibDate(b.startDate).getTime() - toWibDate(a.startDate).getTime(),
  );

  return { upcoming, past };
}

export function sanitizeWhatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export interface PsbWhatsappPayload {
  studentName: string;
  gender: "Putra" | "Putri";
  educationLevel: string;
  originSchool: string;
  city: string;
  guardianName: string;
}

export function buildPsbWhatsappMessage(
  input: PsbWhatsappPayload,
  academicYear: string,
): string {
  const clean = {
    studentName: input.studentName.trim(),
    gender: input.gender,
    educationLevel: input.educationLevel.trim(),
    originSchool: input.originSchool.trim(),
    city: input.city.trim(),
    guardianName: input.guardianName.trim(),
    academicYear: academicYear.trim(),
  };

  return [
    "Assalamu'alaikum Wr. Wb.",
    "Panitia PSB Pondok Pesantren Al-Muflihin Cirebon,",
    "",
    `Saya ingin mendaftarkan / menanyakan informasi PSB Tahun Ajaran ${clean.academicYear}:`,
    "",
    `- Nama Calon Santri: ${clean.studentName}`,
    `- Jenis Kelamin: ${clean.gender}`,
    `- Jenjang Tujuan: ${clean.educationLevel}`,
    `- Asal Sekolah: ${clean.originSchool}`,
    `- Kota/Kabupaten: ${clean.city}`,
    `- Nama Orang Tua/Wali: ${clean.guardianName}`,
    "",
    "Mohon arahan langkah pendaftaran selanjutnya. Terima kasih.",
  ].join("\n");
}

export function buildPsbWhatsappUrl(
  phone: string,
  input: PsbWhatsappPayload,
  academicYear: string,
): string {
  const sanitized = sanitizeWhatsappNumber(phone);
  const message = buildPsbWhatsappMessage(input, academicYear);
  return `https://wa.me/${sanitized}?text=${encodeURIComponent(message)}`;
}

export function isAnnouncementActive(
  announcement: { isActive: boolean; expiresAt?: string },
  now: Date = new Date(),
): boolean {
  if (!announcement.isActive) {
    return false;
  }
  if (!announcement.expiresAt) {
    return true;
  }
  return toWibDate(announcement.expiresAt, true).getTime() >= now.getTime();
}
