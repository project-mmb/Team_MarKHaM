import { calculateDynamicPrice } from "./pricing-engine";
import type { EventInput, PricingInput, PropertyInput } from "./types";

export const sampleProperties: PropertyInput[] = [
  {
    id: "acacia",
    name: "The Acacia Residence",
    district: "Gaborone",
    baseRate: 1250,
    minRate: 800,
    maxRate: 1800,
  },
  {
    id: "delta",
    name: "The Delta Hideaway",
    district: "North-West",
    baseRate: 1800,
    minRate: 1100,
    maxRate: 2600,
  },
  {
    id: "garden",
    name: "The Garden House",
    district: "Central",
    baseRate: 850,
    minRate: 600,
    maxRate: 1300,
  },
  {
    id: "city",
    name: "City Light Apartment",
    district: "Gaborone",
    baseRate: 650,
    minRate: 450,
    maxRate: 1000,
  },
];

export const sampleEvents: EventInput[] = [
  {
    id: "new-year",
    name: "New Year Festivities",
    location: "Gaborone",
    startDate: "2027-01-01",
    endDate: "2027-01-10",
    multiplier: 1.25,
  },
  {
    id: "central-new-year",
    name: "New Year Street Festival",
    location: "Central",
    startDate: "2027-01-01",
    endDate: "2027-01-03",
    multiplier: 1.12,
  },
  {
    id: "marathon",
    name: "Gaborone Marathon",
    location: "Gaborone",
    startDate: "2027-05-14",
    endDate: "2027-05-16",
    multiplier: 1.22,
  },
  {
    id: "chobe",
    name: "Chobe Wildlife Run",
    location: "North-West",
    startDate: "2027-08-06",
    endDate: "2027-08-08",
    multiplier: 1.18,
  },
];

export const defaultInput: PricingInput = {
  property: sampleProperties[0]!,
  checkIn: "2027-01-01",
  event: sampleEvents[0]!,
  occupancy: 0.72,
};

export interface AreaSeed {
  area: string;
  property: PropertyInput;
  event: EventInput | null;
  occupancy: number;
  checkIn: string;
  note: string;
}

export const areaSeeds: AreaSeed[] = [
  {
    area: "Gaborone",
    property: sampleProperties[0]!,
    event: sampleEvents[0]!,
    occupancy: 0.82,
    checkIn: "2027-01-01",
    note: "Festive demand in the capital",
  },
  {
    area: "North-West",
    property: sampleProperties[1]!,
    event: null,
    occupancy: 0.55,
    checkIn: "2027-01-01",
    note: "Quiet season around Maun",
  },
  {
    area: "Central",
    property: sampleProperties[2]!,
    event: sampleEvents[1]!,
    occupancy: 0.68,
    checkIn: "2027-01-01",
    note: "City centre events",
  },
];

export function calculateAreaRates(now: Date = new Date()) {
  return areaSeeds.map((seed) => ({
    ...seed,
    result: calculateDynamicPrice(
      {
        property: seed.property,
        checkIn: seed.checkIn,
        event: seed.event,
        occupancy: seed.occupancy,
      },
      now,
    ),
  }));
}