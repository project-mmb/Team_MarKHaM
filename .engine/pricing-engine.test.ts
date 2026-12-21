import { describe, expect, it } from "vitest";

import {
  analyzePricing,
  buildPriceSeries,
  calculateDynamicPrice,
} from "./pricing-engine";
import type { PricingInput } from "./types";

const NOW = new Date("2026-12-21T12:00:00Z");

const baseInput = (overrides: Partial<PricingInput> = {}): PricingInput => ({
  property: {
    id: "test-property",
    name: "Test Property",
    district: "Gaborone",
    baseRate: 1000,
    minRate: 500,
    maxRate: 2000,
  },
  checkIn: "2027-01-01",
  event: null,
  occupancy: 0.72,
  ...overrides,
});

describe("calculateDynamicPrice", () => {
  it("applies season, event, lead-time and demand factors", () => {
    const result = calculateDynamicPrice(
      baseInput({
        property: {
          id: "acacia",
          name: "The Acacia Residence",
          district: "Gaborone",
          baseRate: 1250,
          minRate: 800,
          maxRate: 1800,
        },
        event: {
          id: "new-year",
          name: "New Year Festivities",
          location: "Gaborone",
          startDate: "2027-01-01",
          endDate: "2027-01-10",
          multiplier: 1.25,
        },
      }),
      NOW,
    );

    expect(result.finalRate).toBeCloseTo(1632.67, 2);
    expect(result.computedRate).toBeCloseTo(1632.67, 2);
    expect(result.clamped).toBe(false);
    expect(result.multiplier).toBeCloseTo(1.3061, 4);
    expect(result.activeEvent?.id).toBe("new-year");
    expect(result.ignoredEvent).toBeNull();
    expect(result.leadTimeDays).toBe(11);
    expect(result.factors.map((factor) => factor.key)).toEqual([
      "season",
      "event",
      "leadTime",
      "demand",
    ]);
  });

  it("reduces the rate in low season with no events", () => {
    const result = calculateDynamicPrice(
      baseInput({
        checkIn: "2027-02-10",
        occupancy: 0.5,
      }),
      NOW,
    );

    expect(result.season.factor).toBe(0.9);
    expect(result.finalRate).toBeCloseTo(918, 2);
    expect(result.finalRate).toBeLessThan(result.baseRate);
    expect(result.activeEvent).toBeNull();
  });

  it("clamps to the host maximum", () => {
    const result = calculateDynamicPrice(
      baseInput({
        property: {
          id: "peak",
          name: "Peak Season Property",
          district: "Gaborone",
          baseRate: 2000,
          minRate: 1000,
          maxRate: 1500,
        },
        checkIn: "2027-07-15",
        occupancy: 0.9,
        event: {
          id: "festival",
          name: "City Festival",
          location: "Gaborone",
          startDate: "2027-07-15",
          endDate: "2027-07-15",
          multiplier: 1.5,
        },
      }),
      NOW,
    );

    expect(result.computedRate).toBeGreaterThan(result.maxRate);
    expect(result.finalRate).toBe(result.maxRate);
    expect(result.clamped).toBe(true);
    expect(result.clampReason).toBe("max");
  });

  it("clamps to the host minimum", () => {
    const lateNow = new Date("2027-02-05T12:00:00Z");
    const result = calculateDynamicPrice(
      baseInput({
        property: {
          id: "value",
          name: "Value Property",
          district: "Gaborone",
          baseRate: 500,
          minRate: 400,
          maxRate: 800,
        },
        checkIn: "2027-02-10",
        occupancy: 0.2,
      }),
      lateNow,
    );

    expect(result.computedRate).toBeLessThan(result.minRate);
    expect(result.finalRate).toBe(result.minRate);
    expect(result.clamped).toBe(true);
    expect(result.clampReason).toBe("min");
  });

  it("ignores an event that does not match the property location", () => {
    const result = calculateDynamicPrice(
      baseInput({
        event: {
          id: "chobe",
          name: "Chobe Wildlife Run",
          location: "North-West",
          startDate: "2027-01-01",
          endDate: "2027-01-10",
          multiplier: 1.25,
        },
      }),
      NOW,
    );

    expect(result.activeEvent).toBeNull();
    expect(result.ignoredEvent?.id).toBe("chobe");
    expect(result.factors.find((factor) => factor.key === "event")?.value).toBe(1);
  });

  it("writes a price log entry", () => {
    const result = calculateDynamicPrice(baseInput(), NOW);

    expect(result.priceLog.logId).toMatch(/^pl_/);
    expect(result.priceLog.propertyId).toBe("test-property");
    expect(result.priceLog.date).toBe("2026-12-21");
    expect(result.priceLog.computedRate).toBe(result.finalRate);
    expect(result.priceLog.multiplierApplied).toBe(result.multiplier);
  });

  it("rounds rates to two decimal places", () => {
    const result = calculateDynamicPrice(baseInput(), NOW);

    expect(Math.round(result.finalRate * 100) / 100).toBe(result.finalRate);
    expect(Math.round(result.computedRate * 100) / 100).toBe(result.computedRate);
  });

  it("rejects a non-positive base rate", () => {
    expect(() =>
      calculateDynamicPrice(
        baseInput({
          property: {
            id: "free",
            name: "Free Property",
            district: "Gaborone",
            baseRate: 0,
            minRate: 0,
            maxRate: 100,
          },
        }),
        NOW,
      ),
    ).toThrow("base rate");
  });
});

describe("buildPriceSeries", () => {
  it("builds a 14-night static vs dynamic series", () => {
    const series = buildPriceSeries(baseInput(), 14, NOW);

    expect(series).toHaveLength(14);
    expect(series[0]?.date).toBe("2026-12-21");
    expect(series.at(-1)?.date).toBe("2027-01-03");
    expect(series.every((point) => point.dynamicRate > 0)).toBe(true);
    expect(new Set(series.map((point) => point.baseRate)).size).toBe(1);
  });

  it("returns an empty series when the horizon is zero", () => {
    expect(buildPriceSeries(baseInput(), 0, NOW)).toEqual([]);
  });
});

describe("analyzePricing", () => {
  it("returns the result and the 14-night series together", () => {
    const analysis = analyzePricing(baseInput(), NOW);

    expect(analysis.result.finalRate).toBeGreaterThan(0);
    expect(analysis.series).toHaveLength(14);
    expect(analysis.input.property.id).toBe("test-property");
  });
});