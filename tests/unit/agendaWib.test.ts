import { describe, expect, it } from "vitest";
import { splitAgendaByWib } from "@/shared/lib/formatters";

describe("splitAgendaByWib", () => {
  it("handles UTC to WIB (UTC+7) midnight boundary accurately", () => {
    const items = [
      {
        id: "same-day-date-only",
        startDate: "2026-12-20",
      },
      {
        id: "next-day-date-only",
        startDate: "2026-12-21",
      },
    ];

    // 2026-12-20T16:59:59Z === 2026-12-20 23:59:59 WIB (still Dec 20 in WIB)
    const beforeWibMidnight = new Date("2026-12-20T16:59:59Z");
    const splitBefore = splitAgendaByWib(items, beforeWibMidnight);
    expect(splitBefore.upcoming.map((item) => item.id)).toEqual([
      "same-day-date-only",
      "next-day-date-only",
    ]);
    expect(splitBefore.past).toHaveLength(0);

    // 2026-12-20T17:00:00Z === 2026-12-21 00:00:00 WIB (Dec 20 has ended in WIB)
    const atWibMidnight = new Date("2026-12-20T17:00:00Z");
    const splitAt = splitAgendaByWib(items, atWibMidnight);
    expect(splitAt.upcoming.map((item) => item.id)).toEqual([
      "next-day-date-only",
    ]);
    expect(splitAt.past.map((item) => item.id)).toEqual(["same-day-date-only"]);
  });

  it("uses endDate fallback when present and sorts upcoming ascending, past descending", () => {
    const items = [
      {
        id: "upcoming-late",
        startDate: "2027-07-24T07:30:00+07:00",
        endDate: "2027-07-29T22:00:00+07:00",
      },
      {
        id: "ongoing-event",
        startDate: "2026-12-10T08:00:00+07:00",
        endDate: "2026-12-25T16:00:00+07:00",
      },
      {
        id: "past-older",
        startDate: "2026-10-22T07:00:00+07:00",
        endDate: "2026-10-22T12:00:00+07:00",
      },
      {
        id: "past-newer",
        startDate: "2026-12-12T08:00:00+07:00",
        endDate: "2026-12-12T15:00:00+07:00",
      },
      {
        id: "upcoming-early",
        startDate: "2027-03-14T08:00:00+07:00",
      },
    ];

    const now = new Date("2026-12-20T10:00:00+07:00");
    const { upcoming, past } = splitAgendaByWib(items, now);

    expect(upcoming.map((item) => item.id)).toEqual([
      "ongoing-event",
      "upcoming-early",
      "upcoming-late",
    ]);
    expect(past.map((item) => item.id)).toEqual(["past-newer", "past-older"]);
  });
});
