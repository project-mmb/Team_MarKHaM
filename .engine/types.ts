export interface PropertyInput {
  id: string;
  name: string;
  district: string;
  baseRate: number;
  minRate: number;
  maxRate: number;
}

export interface EventInput {
  id: string;
  name: string;
  location: string;
  startDate: string;
  endDate: string;
  multiplier: number;
}

export interface PricingInput {
  property: PropertyInput;
  checkIn: string;
  event?: EventInput | null;
  occupancy: number;
}

export interface FactorContribution {
  key: "season" | "event" | "leadTime" | "demand";
  label: string;
  note: string;
  value: number;
  delta: number;
}

export interface PriceLogEntry {
  logId: string;
  propertyId: string;
  date: string;
  computedRate: number;
  multiplierApplied: number;
}

export interface PricingResult {
  propertyId: string;
  propertyName: string;
  district: string;
  checkIn: string;
  baseRate: number;
  computedRate: number;
  finalRate: number;
  minRate: number;
  maxRate: number;
  currency: "BWP";
  clamped: boolean;
  clampReason: "min" | "max" | null;
  leadTimeDays: number;
  season: { month: number; name: string; factor: number };
  activeEvent: EventInput | null;
  ignoredEvent: EventInput | null;
  factors: FactorContribution[];
  multiplier: number;
  rawMultiplier: number;
  priceLog: PriceLogEntry;
  generatedAt: string;
}

export interface PricePoint {
  date: string;
  label: string;
  baseRate: number;
  dynamicRate: number;
}

export interface EngineAnalysis {
  input: PricingInput;
  result: PricingResult;
  series: PricePoint[];
}