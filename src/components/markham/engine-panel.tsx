import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  Check,
  Database,
  Gauge,
  RotateCcw,
  ScrollText,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  analyzePricing,
  defaultInput,
  factorBarWidth,
  factorTone,
  sampleEvents,
  sampleProperties,
  type PriceLogEntry,
} from "../../../.engine";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/markham/shell";

const defaultProperty = sampleProperties[0]!;

export function DynamicEnginePanel() {
  const [propertyId, setPropertyId] = useState(defaultProperty.id);
  const [checkIn, setCheckIn] = useState(defaultInput.checkIn);
  const [eventId, setEventId] = useState(defaultInput.event?.id ?? "");
  const [occupancy, setOccupancy] = useState(defaultInput.occupancy);
  const [ledger, setLedger] = useState<PriceLogEntry[]>(() => [
    analyzePricing(defaultInput).result.priceLog,
  ]);

  const property =
    sampleProperties.find((item) => item.id === propertyId) ?? defaultProperty;
  const event = eventId
    ? (sampleEvents.find((item) => item.id === eventId) ?? null)
    : null;

  const input = useMemo(
    () => ({ property, checkIn, event, occupancy }),
    [property, checkIn, event, occupancy],
  );
  const { result, series } = useMemo(() => analyzePricing(input), [input]);

  function logCurrentRate() {
    setLedger((previous) => [result.priceLog, ...previous].slice(0, 8));
  }

  function reset() {
    setPropertyId(defaultProperty.id);
    setCheckIn(defaultInput.checkIn);
    setEventId(defaultInput.event?.id ?? "");
    setOccupancy(defaultInput.occupancy);
  }

  const factorData = result.factors.map((factor) => ({
    name: factor.label,
    value: factor.value,
  }));

  return (
    <section className="content-section engine-section">
      <SectionHeading
        title="Dynamic Data Engine"
        description="Run the pricing logic against a property, date and local event. Every input is shown on the left and every calculated output, factor and log entry on the right."
      />

      <div className="engine-shell">
        <div className="engine-grid">
          <div className="engine-pane">
            <div className="engine-pane-head">
              <span className="engine-pane-title">
                <Database size={16} />
                Data in
              </span>
              <code className="engine-type">PricingInput</code>
            </div>

            <label className="engine-field">
              <span>Property</span>
              <select
                value={property.id}
                onChange={(event) => setPropertyId(event.target.value)}
              >
                {sampleProperties.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.district}
                  </option>
                ))}
              </select>
            </label>

            <div className="engine-row">
              <label className="engine-field">
                <span>Check-in</span>
                <span className="engine-date-wrap">
                  <CalendarDays size={14} />
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(event) => setCheckIn(event.target.value)}
                  />
                </span>
              </label>

              <label className="engine-field">
                <span>
                  Occupancy{" "}
                  <strong>{Math.round(occupancy * 100)}%</strong>
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(occupancy * 100)}
                  onChange={(event) =>
                    setOccupancy(Number(event.target.value) / 100)
                  }
                />
              </label>
            </div>

            <label className="engine-field">
              <span>Local event</span>
              <select
                value={eventId}
                onChange={(event) => setEventId(event.target.value)}
              >
                <option value="">No event</option>
                {sampleEvents.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} · {item.location}
                  </option>
                ))}
              </select>
            </label>

            <div className="engine-summary">
              <div>
                <span>Base rate</span>
                <strong>P {result.baseRate.toFixed(2)}</strong>
              </div>
              <div>
                <span>Host bounds</span>
                <strong>
                  P {result.minRate.toFixed(2)} – P {result.maxRate.toFixed(2)}
                </strong>
              </div>
              <div>
                <span>Lead time</span>
                <strong>{result.leadTimeDays} days</strong>
              </div>
              <div>
                <span>Season</span>
                <strong>{result.season.name}</strong>
              </div>
            </div>

            <div className="engine-actions">
              <Button onClick={logCurrentRate}>
                <ScrollText size={16} />
                Log price
              </Button>
              <Button variant="ghost" onClick={reset}>
                <RotateCcw size={16} />
                Reset
              </Button>
            </div>
          </div>

          <div className="engine-pane engine-pane-output">
            <div className="engine-pane-head">
              <span className="engine-pane-title">
                <Gauge size={16} />
                Data out
              </span>
              <code className="engine-type">PricingResult</code>
            </div>

            <div className="engine-rate-line">
              <div>
                <span>Dynamic rate / night</span>
                <strong>P {result.finalRate.toFixed(2)}</strong>
              </div>
              <div className="engine-rate-side">
                <span>Base P {result.baseRate.toFixed(2)}</span>
                <span>Multiplier ×{result.multiplier.toFixed(3)}</span>
                {result.clamped ? (
                  <em className="engine-warn">
                    <AlertTriangle size={13} />
                    Capped at host {result.clampReason}
                  </em>
                ) : (
                  <em className="engine-ok">
                    <Check size={13} />
                    Within host bounds
                  </em>
                )}
              </div>
            </div>

            <div className="engine-event-note">
              {result.activeEvent ? (
                <>
                  <Check size={14} />
                  <span>
                    Active event: <strong>{result.activeEvent.name}</strong> ·{" "}
                    {result.activeEvent.location}
                  </span>
                </>
              ) : (
                <>
                  <AlertTriangle size={14} />
                  <span>
                    No active event for {property.district} on this date.
                    {result.ignoredEvent
                      ? ` “${result.ignoredEvent.name}” was skipped.`
                      : ""}
                  </span>
                </>
              )}
            </div>

            <div className="factor-list">
              {result.factors.map((factor) => (
                <div className="factor-row" key={factor.key}>
                  <span>
                    {factor.label}
                    <em>{factor.note}</em>
                  </span>
                  <span className={`factor-bar ${factorTone(factor.value)}`}>
                    <span
                      style={{ width: `${factorBarWidth(factor.value)}%` }}
                    />
                  </span>
                  <strong>×{factor.value.toFixed(3)}</strong>
                </div>
              ))}
            </div>

            <div className="engine-comparison">
              <span>
                Static base
                <strong>P {result.baseRate.toFixed(2)}</strong>
              </span>
              <span>
                Dynamic
                <strong>P {result.finalRate.toFixed(2)}</strong>
              </span>
              <span>
                Difference
                <strong>
                  P {(result.finalRate - result.baseRate).toFixed(2)}
                </strong>
              </span>
            </div>

            <div className="engine-log-entry">
              <ScrollText size={15} />
              <span>PriceLog</span>
              <code>{result.priceLog.logId}</code>
              <span>{result.priceLog.date}</span>
              <span>×{result.priceLog.multiplierApplied.toFixed(3)}</span>
            </div>
          </div>
        </div>

        <div className="engine-charts">
          <div className="engine-chart-card">
            <div className="engine-chart-head">
              <span className="engine-chart-title">
                <TrendingUp size={16} />
                Static vs dynamic
              </span>
              <span>Next 14 nights · P per night</span>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart
                data={series}
                margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                />
                <XAxis
                  dataKey="label"
                  tick={{
                    fontSize: 10,
                    fill: "var(--muted-foreground)",
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{
                    fontSize: 10,
                    fill: "var(--muted-foreground)",
                  }}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid var(--border)",
                    fontSize: 12,
                  }}
                  formatter={(value: number, name: string) => [
                    `P ${value.toFixed(0)}`,
                    name,
                  ]}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="baseRate"
                  name="Base rate"
                  stroke="var(--muted-foreground)"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="dynamicRate"
                  name="Dynamic rate"
                  stroke="var(--brand)"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="engine-chart-card">
            <div className="engine-chart-head">
              <span className="engine-chart-title">
                <Users size={16} />
                Factor multipliers
              </span>
              <span>Applied to base rate</span>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={factorData}
                margin={{ top: 8, right: 12, bottom: 0, left: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0.8, 1.3]}
                  tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: "1px solid var(--border)",
                    fontSize: 12,
                  }}
                  formatter={(value: number) => [
                    `×${value.toFixed(3)}`,
                    "Multiplier",
                  ]}
                />
                <Bar
                  dataKey="value"
                  name="Multiplier"
                  radius={[6, 6, 0, 0]}
                  fill="var(--brand)"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="engine-ledger">
          <div className="engine-chart-head">
            <span className="engine-chart-title">
              <ScrollText size={16} />
              Price log ledger
            </span>
            <span>Latest 8 calculations · in-memory</span>
          </div>
          {ledger.length === 0 ? (
            <p className="engine-empty">
              No calculations logged yet. Adjust the inputs and choose “Log
              price”.
            </p>
          ) : (
            <div className="engine-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Log ID</th>
                    <th>Property</th>
                    <th>Date</th>
                    <th>Computed rate</th>
                    <th>Multiplier</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.map((entry) => {
                    const loggedProperty = sampleProperties.find(
                      (item) => item.id === entry.propertyId,
                    );
                    return (
                      <tr key={entry.logId}>
                        <td>
                          <code>{entry.logId}</code>
                        </td>
                        <td>{loggedProperty?.name ?? entry.propertyId}</td>
                        <td>{entry.date}</td>
                        <td>P {entry.computedRate.toFixed(2)}</td>
                        <td>×{entry.multiplierApplied.toFixed(3)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}