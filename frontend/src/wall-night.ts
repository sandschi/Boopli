import type { QuietHours } from "./types";
import { t } from "./i18n";

/** "9:30", "09:30", "007:30", "+9:30", "09:5" or "09: 30" (the backend reads all of them) as minutes since midnight (NaN when it is not a time). */
function minutes(time: string): number {
  const m = /^\+?(\d+)\s*:\s*\+?(\d+)$/.exec(String(time).trim());
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return Number.NaN;
  return Number(m[1]) * 60 + Number(m[2]);
}

/** The weekday (0 = Monday) and the minutes since midnight at this moment, in the home's time zone. */
function localNow(nowMs: number, tz: string): { day: number; now: number } {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date(nowMs))
    .reduce<Record<string, string>>((o, p) => ((o[p.type] = p.value), o), {});
  const day = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(parts.weekday);
  return { day, now: Number(parts.hour) * 60 + Number(parts.minute) };
}

/**
 * Whether it is night for the wall board: the quiet hours (when Boopli does not nudge) are on and
 * now is outside the hours of nudging. A day with no limit, or quiet hours that are off, is never night.
 */
export function isNight(quiet: QuietHours | undefined, nowMs: number, tz: string): boolean {
  if (!quiet?.enabled) return false;
  const { day, now } = localNow(nowMs, tz);
  const hours = quiet.days?.[String(day)];
  if (!hours) return false;
  const start = minutes(hours.start);
  const stop = minutes(hours.stop);
  if (Number.isNaN(start) || Number.isNaN(stop)) return false; // a time that cannot be read: do not black the screen out
  return now < start || now >= stop;
}

/** Minutes since midnight as "07:30". */
function clock(total: number): string {
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

/** When nudging may go on again: at a time today, at a time tomorrow, or at midnight (tomorrow has no limit). */
export interface QuietEnd {
  when: "today" | "tomorrow" | "midnight";
  time: string; // "07:30"; empty at midnight
}

/**
 * If nudging is held back right now, when it may go on again; otherwise null. The same rule as the
 * backend (`quiet_ends` in engine.py): before today's start it is today's start, after today's stop
 * it is tomorrow's start, and midnight when tomorrow has no limit.
 */
export function quietEnd(quiet: QuietHours | undefined, nowMs: number, tz: string): QuietEnd | null {
  if (!isNight(quiet, nowMs, tz)) return null;
  const { day, now } = localNow(nowMs, tz);
  const today = quiet?.days?.[String(day)];
  const start = today ? minutes(today.start) : Number.NaN;
  if (!Number.isNaN(start) && now < start) return { when: "today", time: clock(start) };
  const next = quiet?.days?.[String((day + 1) % 7)];
  const nextStart = next ? minutes(next.start) : Number.NaN;
  if (!Number.isNaN(nextStart)) return { when: "tomorrow", time: clock(nextStart) };
  return { when: "midnight", time: "" };
}

/** The text for it, in one place for the Today screen and the wall board. */
export function quietText(end: QuietEnd): string {
  if (end.when === "today") return t("common.quiet_hours_until", { time: end.time });
  if (end.when === "tomorrow") return t("common.quiet_hours_until_tomorrow", { time: end.time });
  return t("common.quiet_hours_until_midnight");
}
