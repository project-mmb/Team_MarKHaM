# Dynamic Data Engine

The Dynamic Data Engine turns property, date, event and occupancy signals into a
market-clearing nightly rate. It is the calculation core referenced by REQ-03 and
UC-03 in the project documents, and it feeds the Insights page.

## Formula

```text
rawRate = baseRate × seasonFactor × eventFactor × leadTimeFactor × demandFactor
finalRate = clamp(round2(rawRate), minRate, maxRate)
```

All factors are multipliers, so `1.00` means no adjustment.

| Factor | Source | Behaviour |
| --- | --- | --- |
| Season | Month of the check-in date | Botswana seasonal curve: peak Dec/Jul, low Jan/Feb |
| Event | A local event covering the check-in date in the property's district | Event multiplier, default `1.00` when inactive |
| Lead time | Days from today to check-in | Short notice can carry a premium or clearance move; longer bookings carry a small early-booking adjustment |
| Demand | Historical/assumed occupancy (`0`–`1`) | High occupancy supports a higher rate; low occupancy supports a discount |

The result is clamped to the host's `minRate` and `maxRate`. If the raw value
falls outside those bounds, `clamped` is `true` and `clampReason` reports which
bound was applied. Every calculation writes a `PriceLogEntry` with the final rate
and the applied multiplier.

## Files

- `types.ts` — input, factor, result and price-log contracts.
- `factors.ts` — rounding, date helpers, season table, lead-time/demand curves,
  event resolution and clamping.
- `pricing-engine.ts` — `calculateDynamicPrice`, `buildPriceSeries` and
  `analyzePricing`.
- `data.ts` — sample properties, local events, the default UI scenario and
  per-area seeds used by the Insights cards.
- `pricing-engine.test.ts` — unit tests for factors, clamping, logs and the
  14-night series.
- `index.ts` — public engine surface.

## Using the engine

```ts
import { analyzePricing } from "../.engine";

const analysis = analyzePricing({
  property: {
    id: "acacia",
    name: "The Acacia Residence",
    district: "Gaborone",
    baseRate: 1250,
    minRate: 800,
    maxRate: 1800,
  },
  checkIn: "2027-01-01",
  event: newYearEvent,
  occupancy: 0.72,
});

console.log(analysis.result.finalRate);
console.log(analysis.series);
```

The engine is deterministic for a supplied `now` date; price-log IDs include
a uniqueness suffix. The Insights page calls it in `useMemo`, so the result and
the 14-night series update with the form inputs. The price-log ledger in the UI
records calculations explicitly; it is an in-memory stand-in for the `PriceLogs`
table from the design documents.

## Tests

```sh
npm test
```

The engine tests are picked up alongside the app routing test. They use a fixed
`now` date so results stay stable.