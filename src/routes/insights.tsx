import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  TrendingUp,
  ShieldCheck,
  Coffee,
  MapPin,
  RotateCcw,
  ArrowUpRight,
  Trees,
  Building2,
  Heart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/markham/shell";
import { ListingCard } from "@/components/markham/listing-card";
import { listings, villa, pageHead } from "@/lib/markham-data";
import { DynamicEnginePanel } from "@/components/markham/engine-panel";
import { calculateAreaRates } from "../../.engine";
export const Route = createFileRoute("/insights")({
  head: () =>
    pageHead(
      "Find your fit",
      "Explore neighbourhood insights and discover your ideal Botswana stay with a personalised preference questionnaire.",
    ),
  component: InsightsPage,
});
const questions = [
  {
    title: "What brings you here?",
    subtitle: "Let’s start with the kind of chapter you’re planning.",
    options: ["A little getaway", "Work & business", "A longer stay", "A new beginning"],
  },
  {
    title: "What’s your kind of setting?",
    subtitle: "Picture the place you would love to wake up in.",
    options: ["City & convenience", "Nature & quiet", "A bit of both", "Surprise me"],
  },
  {
    title: "What’s your nightly budget?",
    subtitle: "A comfortable price is part of feeling at home.",
    options: ["Under P 700", "P 700–1,300", "P 1,300–2,000", "Flexible"],
  },
  {
    title: "What matters most?",
    subtitle: "Choose the one thing your stay shouldn’t be without.",
    options: ["Wi-Fi & workspace", "Peace & privacy", "Nearby amenities", "Space for everyone"],
  },
];
const areas = [
  {
    name: "Gaborone",
    activity: "High",
    score: "82",
    amenities: "94",
    tag: "City living",
    text: "Cafés, shopping and business connections",
    image: listings[1]!.image,
  },
  {
    name: "North-West",
    activity: "Moderate",
    score: "76",
    amenities: "68",
    tag: "Nature escapes",
    text: "Open spaces and a slower pace",
    image: listings[2]!.image,
  },
  {
    name: "Central",
    activity: "Moderate",
    score: "79",
    amenities: "75",
    tag: "Everyday balance",
    text: "Room to settle into a local rhythm",
    image: listings[0]!.image,
  },
];
function InsightsPage() {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [metric, setMetric] = useState("Activity");
  const areaRates = useMemo(() => calculateAreaRates(), []);
  const rateByArea = useMemo(
    () => new Map(areaRates.map((item) => [item.area, item.result])),
    [areaRates],
  );
  const areaCards = areas.map((area) => ({
    ...area,
    rate: rateByArea.get(area.name),
  }));
  const answer = answers[step];
  const result =
    answers[1] === "Nature & quiet"
      ? listings[2]!
      : answers[2] === "Under P 700"
        ? listings[1]!
        : listings[0]!;
  return (
    <main className="page">
      <div className="page-intro">
        <p className="eyebrow">A LITTLE CLARITY. A BETTER STAY.</p>
        <h1>
          More than a place. Your place<span className="brand-dot">.</span>
        </h1>
        <p>Get a feel for the neighbourhood, and find what feels right for you.</p>
      </div>
      <section className="match-section">
        <div className="match-photo">
          <img
            src={villa}
            width={1536}
            height={1024}
            alt="Quiet poolside home surrounded by trees"
          />
          <div>
            <Sparkles size={24} />
            <h2>
              A place that
              <br />
              gets you.
            </h2>
          </div>
        </div>
        <div className="match-content">
          {!started ? (
            <>
              <p className="eyebrow">
                <Sparkles size={15} />
                THE PERSONAL TOUCH
              </p>
              <h2>Let’s find your fit.</h2>
              <p>Not everyone is looking for the same thing. Tell us a little about yours.</p>
              <div className="match-highlights">
                <span>
                  <Check size={16} />
                  Your pace
                </span>
                <span>
                  <Check size={16} />
                  Your budget
                </span>
                <span>
                  <Check size={16} />
                  Your priorities
                </span>
              </div>
              <Button size="lg" onClick={() => setStarted(true)}>
                Find my fit
                <ArrowRight />
              </Button>
              <span className="demo-note">4 quick questions · Recommendation preview</span>
            </>
          ) : done ? (
            <>
              <p className="eyebrow">YOUR STAY PROFILE</p>
              <h2>
                {answers[1] === "Nature & quiet"
                  ? "The quiet explorer."
                  : "The thoughtful traveller."}
              </h2>
              <p>{answers.join(" · ")}</p>
              <p className="recommendation-text">
                A little inspiration for your next chapter: <strong>{result.name}</strong>.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setDone(false);
                  setStep(0);
                  setAnswers([]);
                }}
              >
                <RotateCcw />
                Start again
              </Button>
              <span className="demo-note">
                Illustrative match only. The Dynamic Data Engine powers the rate
                calculator below.
              </span>
            </>
          ) : (
            <>
              <div className="question-progress">
                <span>YOUR IDEAL STAY</span>
                <span>{step + 1} / 4</span>
              </div>
              <div className="progress-track">
                <div className={`progress-fill progress-${step + 1}`} />
              </div>
              <h2>{questions[step]!.title}</h2>
              <p>{questions[step]!.subtitle}</p>
              <div className="question-options">
                {questions[step]!.options.map((option) => (
                  <Button
                    key={option}
                    variant={answer === option ? "secondary" : "outline"}
                    aria-pressed={answer === option}
                    onClick={() =>
                      setAnswers((prev) => {
                        const next = [...prev];
                        next[step] = option;
                        return next;
                      })
                    }
                  >
                    {option}
                    {answer === option && <Check size={15} />}
                  </Button>
                ))}
              </div>
              <div className="question-actions">
                <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>
                  <ArrowLeft />
                  Back
                </Button>
                <Button
                  disabled={!answer}
                  onClick={() => (step === 3 ? setDone(true) : setStep(step + 1))}
                >
                  {step === 3 ? "See my fit" : "Continue"}
                  <ArrowRight />
                </Button>
              </div>
            </>
          )}
        </div>
      </section>
      {done && (
        <section className="content-section">
          <SectionHeading
            title="A stay to start with"
            description="An example based on your preferences."
          />
          <div className="match-result">
            <ListingCard listing={result} />
          </div>
        </section>
      )}
      <section className="content-section">
        <SectionHeading
          title="Get to know the neighbourhood"
          description="A closer look at the things that shape everyday life."
        />
        <div className="insight-controls">
          <div className="metric-tabs">
            {[
              { name: "Activity", icon: TrendingUp },
              { name: "Safety", icon: ShieldCheck },
              { name: "Amenities", icon: Coffee },
            ].map(({ name, icon: Icon }) => (
              <Button
                key={name}
                variant={metric === name ? "secondary" : "ghost"}
                onClick={() => setMetric(name)}
              >
                <Icon />
                {name}
              </Button>
            ))}
          </div>
          <span className="data-badge">Illustrative data · Not live</span>
        </div>
        <div className="area-grid">
          {areaCards.map((a) => (
            <article className="area-card" key={a.name}>
              <div className="area-photo">
                <img
                  src={a.image}
                  alt={`${a.name} stay inspiration`}
                  loading="lazy"
                  width={1024}
                  height={768}
                />
                <span className="photo-tag">{a.tag}</span>
              </div>
              <div className="area-content">
                <h3>
                  <MapPin size={16} />
                  {a.name}
                </h3>
                <p>{a.text}</p>
                <div className="area-score">
                  <span>
                    {metric === "Activity"
                      ? "Area activity"
                      : metric === "Safety"
                        ? "Safety index"
                        : "Amenity access"}
                  </span>
                  <strong>
                    {metric === "Activity"
                      ? a.activity
                      : metric === "Safety"
                        ? `${a.score}/100`
                        : `${a.amenities}/100`}
                  </strong>
                </div>
                <div className="area-meter">
                  <span
                    className={`area-fill fill-${metric === "Activity" ? (a.activity === "High" ? "94" : "75") : metric === "Safety" ? a.score : a.amenities}`}
                  />
                </div>
                {a.rate && (
                  <div className="area-engine">
                    <span>
                      <Sparkles size={12} />
                      Engine rate · Jan 1
                    </span>
                    <strong>P {a.rate.finalRate.toFixed(0)}</strong>
                    <small>
                      base P {a.rate.baseRate.toFixed(0)} ·{" "}
                      {a.rate.clamped
                        ? "capped"
                        : `${Math.round(
                            (a.rate.finalRate / a.rate.baseRate - 1) * 100,
                          )}%`}
                    </small>
                  </div>
                )}
                <Button variant="link" asChild>
                  <Link to="/listings" search={{ district: a.name }}>
                    Explore stays
                    <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
        <p className="sample-caption">
          All activity, safety and amenity scores are fictional examples, not an assessment of these
          areas.
        </p>
      </section>
      <DynamicEnginePanel />
    </main>
  );
}
