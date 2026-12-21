import type { EventInput } from "./types";

const MS_PER_DAY = 86_400_000;

const SEASONS: Record<number, { name: string; factor: number }> = {
  1: { name: "Low season · Jan", factor: 0.95 },
  2: { name: "Low season · Feb", factor: 0.9 },
  3: { name: "Shoulder season · Mar", factor: 0.95 },
  4: { name: "School holidays · Apr", factor: 1.04 },
  5: { name: "Shoulder season · May", factor: 0.98 },
  6: { name: "Season start · Jun", factor: 1.08 },
  7: { name: "Peak season · Jul", factor: 1.18 },
  8: { name: "Peak season · Aug", factor: 1.12 },
  9: { name: "Shoulder season · Sep", factor: 1.05 },
  10: { name: "Shoulder season · Oct", factor: 1 },
  11: { name: "Festive build-up · Nov", factor: 1.08 },
  12: { name: "Peak festive · Dec", factor: 1.22 },
};

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function round4(value: number): number {
  return Math.round((value + Number.EPSILON) * 10000) / 10000;
}

export function parseISODate(value: string): Date {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new Error(`Invalid ISO date: ${value}`);
  return date;
}

export function toISODate(value: Date): string {
  return value.toISOString().slice(0, 10);
}

export function todayISO(now: Date = new Date()): string {
  return toISODate(now);
}

export function addDaysISO(value: string, days: number): string {
  const date = parseISODate(value);
  date.setUTCDate(date.getUTCDate() + days);
  return toISODate(date);
}

export function daysBetween(startISO: string, endISO: string): number {
  return Math.round((Date.parse(endISO) - Date.parse(startISO)) / MS_PER_DAY);
}

export function daysUntil(checkInISO: string, nowISO: string): number {
  return Math.max(0, daysBetween(nowISO, checkInISO));
}

export function monthFromISO(isoDate: string): number {
  return parseISODate(isoDate).getUTCMonth() + 1;
}

export function formatDayLabel(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(parseISODate(isoDate));
}

export function seasonFor(checkInISO: string): { month: number; name: string; factor: number } {
  const month = monthFromISO(checkInISO);
  const season = SEASONS[month]!;
  return { month, name: season.name, factor: season.factor };
}

export function leadTimeFactor(leadTimeDays: number, occupancy: number): number {
  if (leadTimeDays <= 7) return occupancy >= 0.6 ? 1.12 : 0.92;
  if (leadTimeDays <= 30) return 1 + occupancy * 0.08;
  if (leadTimeDays <= 90) return 1 + occupancy * 0.04;
  return 0.98;
}

export function demandFactor(occupancy: number): number {
  if (occupancy >= 0.85) return 1.1;
  if (occupancy >= 0.65) return 1.04;
  if (occupancy >= 0.4) return 1;
  return 0.94;
}

export function resolveEvent(
  event: EventInput | null | undefined,
  checkInISO: string,
  district: string,
): { active: EventInput | null; ignored: EventInput | null } {
  if (!event) return { active: null, ignored: null };

  const inRange = checkInISO >= event.startDate && checkInISO <= event.endDate;
  const sameLocation =
    event.location.trim().toLowerCase() === district.trim().toLowerCase();

  if (inRange && sameLocation) return { active: event, ignored: null };
  return { active: null, ignored: event };
}

export function clampRate(
  value: number,
  minRate: number,
  maxRate: number,
): { final: number; clamped: boolean; reason: "min" | "max" | null } {
  const lower = Math.min(minRate, maxRate);
  const upper = Math.max(minRate, maxRate);

  if (value < lower) return { final: round2(lower), clamped: true, reason: "min" };
  if (value > upper) return { final: round2(upper), clamped: true, reason: "max" };
  return { final: round2(value), clamped: false, reason: null };
}

export function factorBarWidth(value: number): number {
  return Math.max(2, Math.min(100, ((value - 0.8) / 0.5) * 100));
}

export function factorTone(value: number): "low" | "flat" | "high" {
  if (value < 0.999) return "low";
  if (value > 1.001) return "high";
  return "flat";
}