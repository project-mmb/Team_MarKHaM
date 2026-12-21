import {
  addDaysISO,
  clampRate,
  daysUntil,
  demandFactor,
  formatDayLabel,
  leadTimeFactor,
  resolveEvent,
  round2,
  round4,
  seasonFor,
  todayISO,
} from "./factors";
import type {
  EngineAnalysis,
  FactorContribution,
  PricingInput,
  PricingResult,
  PriceLogEntry,
  PricePoint,
} from "./types";

function createPriceLog(
  propertyId: string,
  date: string,
  computedRate: number,
  multiplierApplied: number,
): PriceLogEntry {
  const unique = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    logId: `pl_${propertyId}_${unique}`,
    propertyId,
    date,
    computedRate,
    multiplierApplied,
  };
}

function buildFactors(
  season: { month: number; name: string; factor: number },
  activeEvent: { multiplier: number; name: string } | null,
  ignoredEvent: boolean,
  leadTimeDays: number,
  lead: number,
  occupancy: number,
  demand: number,
): FactorContribution[] {
  const eventFactor = activeEvent?.multiplier ?? 1;
  const eventNote = activeEvent
    ? activeEvent.name
    : ignoredEvent
      ? "Not active for this stay"
      : "No event booked";

  return [
    {
      key: "season",
      label: "Season",
      note: season.name,
      value: round4(season.factor),
      delta: round4(season.factor - 1),
    },
    {
      key: "event",
      label: "Event",
      note: eventNote,
      value: round4(eventFactor),
      delta: round4(eventFactor - 1),
    },
    {
      key: "leadTime",
      label: "Lead time",
      note: `${leadTimeDays} day${leadTimeDays === 1 ? "" : "s"} to check-in`,
      value: round4(lead),
      delta: round4(lead - 1),
    },
    {
      key: "demand",
      label: "Demand",
      note: `${Math.round(occupancy * 100)}% occupancy`,
      value: round4(demand),
      delta: round4(demand - 1),
    },
  ];
}

export function calculateDynamicPrice(
  input: PricingInput,
  now: Date = new Date(),
): PricingResult {
  const baseRate = input.property.baseRate;
  if (!Number.isFinite(baseRate) || baseRate <= 0) {
    throw new Error("Property base rate must be greater than zero.");
  }

  const occupancy = Math.min(1, Math.max(0, input.occupancy));
  const nowISO = todayISO(now);
  const leadTimeDays = daysUntil(input.checkIn, nowISO);
  const season = seasonFor(input.checkIn);
  const { active, ignored } = resolveEvent(
    input.event,
    input.checkIn,
    input.property.district,
  );

  const eventFactor = active?.multiplier ?? 1;
  const lead = leadTimeFactor(leadTimeDays, occupancy);
  const demand = demandFactor(occupancy);

  const rawRate =
    input.property.baseRate * season.factor * eventFactor * lead * demand;

  const minRate = Math.min(input.property.minRate, input.property.maxRate);
  const maxRate = Math.max(input.property.minRate, input.property.maxRate);
  const { final: finalRate, clamped, reason } = clampRate(
    rawRate,
    minRate,
    maxRate,
  );

  const multiplier = round4(finalRate / baseRate);
  const rawMultiplier = round4(rawRate / baseRate);

  return {
    propertyId: input.property.id,
    propertyName: input.property.name,
    district: input.property.district,
    checkIn: input.checkIn,
    baseRate: round2(baseRate),
    computedRate: round2(rawRate),
    finalRate,
    minRate: round2(minRate),
    maxRate: round2(maxRate),
    currency: "BWP",
    clamped,
    clampReason: reason,
    leadTimeDays,
    season,
    activeEvent: active,
    ignoredEvent: ignored,
    factors: buildFactors(
      season,
      active,
      Boolean(ignored),
      leadTimeDays,
      lead,
      occupancy,
      demand,
    ),
    multiplier,
    rawMultiplier,
    priceLog: createPriceLog(input.property.id, nowISO, finalRate, multiplier),
    generatedAt: now.toISOString(),
  };
}

export function buildPriceSeries(
  input: PricingInput,
  days = 14,
  now: Date = new Date(),
): PricePoint[] {
  const count = Math.max(0, Math.floor(days));
  const startISO = todayISO(now);
  const occupancy = Math.min(1, Math.max(0, input.occupancy));
  const demand = demandFactor(occupancy);

  return Array.from({ length: count }, (_, index) => {
    const date = addDaysISO(startISO, index);
    const leadTimeDays = daysUntil(date, startISO);
    const season = seasonFor(date);
    const { active } = resolveEvent(
      input.event,
      date,
      input.property.district,
    );
    const eventFactor = active?.multiplier ?? 1;
    const lead = leadTimeFactor(leadTimeDays, occupancy);
    const dynamicRate = round2(
      input.property.baseRate *
        season.factor *
        eventFactor *
        lead *
        demand,
    );

    return {
      date,
      label: formatDayLabel(date),
      baseRate: round2(input.property.baseRate),
      dynamicRate,
    };
  });
}

export function analyzePricing(
  input: PricingInput,
  now: Date = new Date(),
): EngineAnalysis {
  return {
    input,
    result: calculateDynamicPrice(input, now),
    series: buildPriceSeries(input, 14, now),
  };
}