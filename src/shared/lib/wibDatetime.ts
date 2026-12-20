import { WIB_TIMEZONE } from "./formatters";

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATETIME_LOCAL_MINUTE_REGEX = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;
const DATETIME_LOCAL_SECOND_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?$/;
const ISO_DATETIME_REGEX =
  /^(\d{4})-(\d{2})-(\d{2})[Tt](\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|z|[+-]\d{2}:\d{2})$/;

function isValidCalendarDate(
  year: number,
  month: number,
  day: number,
): boolean {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }
  const check = new Date(0);
  check.setUTCFullYear(year, month - 1, day);
  check.setUTCHours(0, 0, 0, 0);
  return (
    check.getUTCFullYear() === year &&
    check.getUTCMonth() === month - 1 &&
    check.getUTCDate() === day
  );
}

function isValidTimeParts(hour: number, minute: number, second = 0): boolean {
  return (
    Number.isInteger(hour) &&
    Number.isInteger(minute) &&
    Number.isInteger(second) &&
    hour >= 0 &&
    hour <= 23 &&
    minute >= 0 &&
    minute <= 59 &&
    second >= 0 &&
    second <= 59
  );
}

function isValidTimezoneOffset(offset: string): boolean {
  if (offset === "Z" || offset === "z") {
    return true;
  }
  const match = /^[+-](\d{2}):(\d{2})$/.exec(offset);
  if (!match) {
    return false;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59;
}

export function normalizeWibDatetimeInput(
  raw: string,
  options?: { endOfDayIfDateOnly?: boolean },
): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "";
  }

  const dateOnlyMatch = DATE_ONLY_REGEX.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    if (!isValidCalendarDate(year, month, day)) {
      return "";
    }
    const suffix = options?.endOfDayIfDateOnly
      ? "T23:59:59+07:00"
      : "T00:00:00+07:00";
    const candidate = `${trimmed}${suffix}`;
    return Number.isNaN(Date.parse(candidate)) ? "" : candidate;
  }

  const minuteMatch = DATETIME_LOCAL_MINUTE_REGEX.exec(trimmed);
  if (minuteMatch) {
    const year = Number(minuteMatch[1]);
    const month = Number(minuteMatch[2]);
    const day = Number(minuteMatch[3]);
    const hour = Number(minuteMatch[4]);
    const minute = Number(minuteMatch[5]);
    if (
      !isValidCalendarDate(year, month, day) ||
      !isValidTimeParts(hour, minute)
    ) {
      return "";
    }
    const candidate = `${trimmed}:00+07:00`;
    return Number.isNaN(Date.parse(candidate)) ? "" : candidate;
  }

  const secondMatch = DATETIME_LOCAL_SECOND_REGEX.exec(trimmed);
  if (secondMatch) {
    const year = Number(secondMatch[1]);
    const month = Number(secondMatch[2]);
    const day = Number(secondMatch[3]);
    const hour = Number(secondMatch[4]);
    const minute = Number(secondMatch[5]);
    const second = Number(secondMatch[6]);
    if (
      !isValidCalendarDate(year, month, day) ||
      !isValidTimeParts(hour, minute, second)
    ) {
      return "";
    }
    const candidate = `${trimmed}+07:00`;
    return Number.isNaN(Date.parse(candidate)) ? "" : candidate;
  }

  if (isValidIsoDatetime(trimmed)) {
    return trimmed;
  }

  return "";
}

export function isValidIsoDatetime(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) {
    return false;
  }
  const match = ISO_DATETIME_REGEX.exec(trimmed);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4]);
  const minute = Number(match[5]);
  const second = match[6] ? Number(match[6]) : 0;
  const offset = match[7] ?? "";

  if (
    !isValidCalendarDate(year, month, day) ||
    !isValidTimeParts(hour, minute, second) ||
    !isValidTimezoneOffset(offset)
  ) {
    return false;
  }

  return !Number.isNaN(Date.parse(trimmed));
}

export function toWibDatetimeLocalValue(
  isoOrDate: string | null | undefined,
): string {
  if (!isoOrDate) {
    return "";
  }
  const trimmed = isoOrDate.trim();
  if (!trimmed) {
    return "";
  }
  if (DATE_ONLY_REGEX.test(trimmed)) {
    return `${trimmed}T00:00`;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: WIB_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(parsed);

  const getPart = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const year = getPart("year");
  const month = getPart("month");
  const day = getPart("day");
  const hour = getPart("hour");
  const minute = getPart("minute");

  if (!year || !month || !day || !hour || !minute) {
    return "";
  }

  return `${year}-${month}-${day}T${hour}:${minute}`;
}
