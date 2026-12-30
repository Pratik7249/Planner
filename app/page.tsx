"use client";
import { useEffect, useState } from "react";
import { cities } from "./cities";
import { FocusTimer, Investments, Letter, type Holding } from "./extras";
import { applyBackup, createBackup, downloadBackup } from "./backup/model";
import UnifiedPlanner from "./reference/UnifiedPlanner";
import { mergeReferenceState } from "./reference/state";
import type { ReferenceSnapshot } from "./reference/ReferenceView";
import { mergeTodayState, type TodaySnapshot } from "./today/state";
type Step = { id: string; title: string; done: boolean; children: Step[] };
type Goal = {
  id: string;
  title: string;
  target: number;
  earned: number;
  unit: string;
  steps: Step[];
};
type Task = { id: string; text: string; done: boolean };
type Day = { habits: boolean[]; water: number; tasks: Task[]; note: string };
type Workout = {
  id: string;
  date: string;
  split: string;
  muscles: string[];
  minutes: number;
  exercises: { name: string; sets: number; reps: number; weight: number }[];
  notes: string;
};
type Trip = {
  id: string;
  city: string;
  state: string;
  lat: number;
  lon: number;
  visited: boolean;
};
type Transaction = { id: string; label: string; amount: number; date: string };
type Place = [string, string, number, number];
type Data = {
  today?: TodaySnapshot;
  reference?: ReferenceSnapshot;
  holdings: Holding[];
  letter: string;
  letterDate: string;
  theme: string;
  investMonths: Record<string, boolean>;
  days: Record<string, Day>;
  goals: Goal[];
  savings: number;
  savingsTarget: number;
  deposits: Transaction[];
  transactions: Transaction[];
  workouts: Workout[];
  trips: Trip[];
  intentions: Record<string, string>;
  schedule: Record<string, { time: string; text: string }[]>;
  habitLabels: string[];
};
const id = () => Math.random().toString(36).slice(2, 10);
const key = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const blank = (): Day => ({
  habits: [false, false, false, false, false],
  water: 0,
  tasks: [],
  note: "",
});
const cash = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
const pct = (a: number, b: number) =>
  Math.max(0, Math.min(100, b ? (a / b) * 100 : 0));
const base: Data = {
  holdings: [],
  letter: "",
  letterDate: "2027-12-31",
  theme: "Dark green",
  investMonths: {},
  days: {},
  goals: [
    {
      id: "freelance",
      title: "Earn ₹1 lakh freelancing",
      target: 100000,
      earned: 0,
      unit: "₹",
      steps: [
        "Build my portfolio",
        "Reach out to 10 businesses",
        "Land the first client",
        "Deliver the first project",
        "Reach ₹1 lakh",
      ].map((title) => ({ id: id(), title, done: false, children: [] })),
    },
    {
      id: "fitness",
      title: "Build a stronger body",
      target: 12,
      earned: 0,
      unit: "weeks",
      steps: [
        "Choose a workout split",
        "Complete 4 consistent weeks",
        "Track strength progress",
        "Complete 12 weeks",
      ].map((title) => ({ id: id(), title, done: false, children: [] })),
    },
    {
      id: "india",
      title: "Explore India",
      target: 12,
      earned: 0,
      unit: "cities",
      steps: [
        "Choose the first city",
        "Plan transport and stay",
        "Take the first trip",
      ].map((title) => ({ id: id(), title, done: false, children: [] })),
    },
  ],
  savings: 0,
  savingsTarget: 100000,
  deposits: [],
  transactions: [],
  workouts: [],
  trips: [],
  intentions: {},
  schedule: {},
  habitLabels: [
    "Walk 20 minutes",
    "Read 10 pages",
    "Cook at home",
    "Call someone",
    "Phone off by 10",
  ],
};
const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const muscles = [
  "Chest",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Abs",
  "Obliques",
  "Quads",
  "Hamstrings",
  "Glutes",
  "Calves",
  "Back",
  "Lats",
  "Traps",
  "Forearms",
];
const splits: Record<string, string[]> = {
  Push: ["Chest", "Shoulders", "Triceps"],
  Pull: ["Back", "Lats", "Traps", "Biceps", "Forearms"],
  Legs: ["Quads", "Hamstrings", "Glutes", "Calves"],
  Core: ["Abs", "Obliques"],
  "Full body": muscles,
  Cardio: ["Quads", "Calves"],
  Custom: [],
};
const flatten = (s: Step[]): Step[] =>
  s.flatMap((x) => [x, ...flatten(x.children)]);
function Scene({
  date,
  data,
  sample,
}: {
  date: Date;
  data: Data;
  sample: boolean;
}) {
  return (
    <div className="scene" aria-hidden="true">
      <div className="stars" />
      <div className="sun" />
      <div className="cloud c1" />
      <div className="cloud c2" />
      <div className="distant-city">
        {months.map((m, i) => (
          <i key={m} style={{ height: 90 + ((i * 47) % 145) }} />
        ))}
      </div>
      <div className="skyline">
        {months.map((m, i) => {
          return (
            <div
              className={
                "building-wrap " + (date.getMonth() === i ? "this-month" : "")
              }
              key={m}
            >
              <div className="antenna" />
              <div
                className="building"
                style={{ height: 115 + ((i * 29) % 105) }}
              >
                <div className="roof" />
                <div className="windows">
                  {Array.from(
                    {
                      length: new Date(date.getFullYear(), i + 1, 0).getDate(),
                    },
                    (_, j) => {
                      const d =
                        data.days[key(new Date(date.getFullYear(), i, j + 1))];
                      return (
                        <i
                          key={j}
                          className={
                            sample || d?.habits.some(Boolean) ? "lit" : ""
                          }
                        />
                      );
                    },
                  )}
                </div>
                {date.getMonth() === i && (
                  <span className="date-bubble">
                    {m} {date.getDate()}
                  </span>
                )}
              </div>
              <span>{m}</span>
            </div>
          );
        })}
      </div>
      <div className="ground" />
    </div>
  );
}
function Steps({
  items,
  onChange,
  level = 0,
}: {
  items: Step[];
  onChange: (s: Step[]) => void;
  level?: number;
}) {
  return (
    <div className="step-editor">
      {items.map((s) => (
        <div key={s.id}>
          <div className="step-line">
            <input
              type="checkbox"
              checked={s.done}
              onChange={(e) =>
                onChange(
                  items.map((x) =>
                    x.id === s.id ? { ...x, done: e.target.checked } : x,
                  ),
                )
              }
            />
            <input
              aria-label="Subgoal title"
              value={s.title}
              onChange={(e) =>
                onChange(
                  items.map((x) =>
                    x.id === s.id ? { ...x, title: e.target.value } : x,
                  ),
                )
              }
            />
            <button
              title="Add nested subgoal"
              onClick={() =>
                onChange(
                  items.map((x) =>
                    x.id === s.id
                      ? {
                          ...x,
                          children: [
                            ...x.children,
                            {
                              id: id(),
                              title: "New subgoal",
                              done: false,
                              children: [],
                            },
                          ],
                        }
                      : x,
                  ),
                )
              }
            >
              ＋
            </button>
            <button
              title="Delete subgoal"
              onClick={() => onChange(items.filter((x) => x.id !== s.id))}
            >
              ×
            </button>
          </div>
          <Steps
            items={s.children}
            level={level + 1}
            onChange={(children) =>
              onChange(
                items.map((x) => (x.id === s.id ? { ...x, children } : x)),
              )
            }
          />
        </div>
      ))}
    </div>
  );
}
export default function Home() {
  const [restoreEpoch, setRestoreEpoch] = useState(0);
  const [tab, setTab] = useState("Today"),
    [date, setDate] = useState(new Date()),
    [data, setData] = useState<Data>(base),
    [loaded, setLoaded] = useState(false),
    [saved, setSaved] = useState(true),
    [selectedGoal, setSelectedGoal] = useState("freelance"),
    [editGoal, setEditGoal] = useState(false),
    [form, setForm] = useState(""),
    [amount, setAmount] = useState(""),
    [label, setLabel] = useState(""),
    [search, setSearch] = useState(""),
    [toast, setToast] = useState(""),
    [split, setSplit] = useState("Push"),
    [selectedMuscles, setSelectedMuscles] = useState<string[]>(splits.Push),
    [minutes, setMinutes] = useState(60),
    [notes, setNotes] = useState(""),
    [exercises, setExercises] = useState([
      { name: "Bench press", sets: 3, reps: 10, weight: 0 },
    ]),
    [tripCity, setTripCity] = useState(""),
    [tripState, setTripState] = useState(""),
    [tripLat, setTripLat] = useState(""),
    [tripLon, setTripLon] = useState(""),
    [catalog, setCatalog] = useState<Place[]>(
      cities.map((c) => [c[0], c[1], c[2], c[3]]),
    ),
    [shard, setShard] = useState<Place[]>([]),
    [placeLoading, setPlaceLoading] = useState(false),
    [geo, setGeo] = useState<number[][][][]>([]),
    [calendarView, setCalendarView] = useState("Month"),
    [yearView, setYearView] = useState("City"),
    [settings, setSettings] = useState(false),
    [focus, setFocus] = useState(false),
    [sampleYear, setSampleYear] = useState(false),
    [moneyView, setMoneyView] = useState("Cashflow"),
    [editHabits, setEditHabits] = useState(false),
    [calMonth, setCalMonth] = useState(new Date());
  useEffect(() => {
    try {
      const raw = localStorage.getItem("daylight-planner-v1");
      if (raw) setData({ ...base, ...JSON.parse(raw) });
      else {
        const old = localStorage.getItem("focus-2027-redesign");
        if (old) {
          const o = JSON.parse(old);
          setData({
            ...base,
            goals:
              o.goals?.map((g: any) => ({
                id: g.id,
                title: g.title,
                target: g.target,
                earned: g.current,
                unit: g.unit,
                steps: g.children.map((s: any) => ({ ...s, children: [] })),
              })) || base.goals,
            savings: o.savings || 0,
            savingsTarget: o.savingsTarget || 100000,
            days: {
              [key(new Date())]: {
                ...blank(),
                tasks: (o.tasks || []).map((text: string, i: number) => ({
                  id: id(),
                  text,
                  done: !!o.habits?.[i],
                })),
              },
            },
            workouts: (o.workouts || []).map((w: any) => ({
              ...w,
              split: w.name,
              minutes: w.duration,
              exercises: [],
            })),
            trips: (o.trips || []).map((t: any) => {
              const c = cities.find((c) => c[0] === t.city);
              return {
                ...t,
                visited: t.done,
                lat: c?.[2] || 0,
                lon: c?.[3] || 0,
              };
            }),
          });
        }
      }
    } catch {
      setToast(
        "Saved data could not be read. Your existing storage has not been deleted.",
      );
    }
    setLoaded(true);
    fetch("/india.geojson")
      .then((r) => r.json())
      .then((g) =>
        setGeo(
          g.geometry.type === "MultiPolygon"
            ? g.geometry.coordinates
            : [g.geometry.coordinates],
        ),
      )
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem("daylight-planner-v1", JSON.stringify(data));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }, [data, loaded]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(t);
  }, [toast]);
  useEffect(() => {
    if (tab !== "India trips") return;
    fetch("/india-cities.json")
      .then((r) => r.json())
      .then((p) => setCatalog(p))
      .catch(() =>
        setToast(
          "City catalogue unavailable. Starter cities and custom entry still work.",
        ),
      );
  }, [tab]);
  const prefix =
    search
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()[0] || "";
  useEffect(() => {
    if (tab !== "India trips" || !prefix) {
      setShard([]);
      return;
    }
    let active = true;
    setShard([]);
    setPlaceLoading(true);
    const letter = /^[a-z]$/.test(prefix) ? prefix : "other";
    fetch(`/places/${letter}.json`)
      .then((r) => r.json())
      .then((rows) => {
        if (active) setShard(rows);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setPlaceLoading(false);
      });
    return () => {
      active = false;
    };
  }, [prefix, tab]);
  const matchedPlaces = [...catalog, ...shard].filter(
    (c, i, a) =>
      `${c[0]} ${c[1]}`.toLowerCase().includes(search.toLowerCase()) &&
      !data.trips.some(
        (t) =>
          t.city === c[0] && t.state === c[1] && Math.abs(t.lat - c[2]) < 0.001,
      ),
  );
  const uniquePlaces = Array.from(
    new Map(matchedPlaces.map((c) => [`${c[0]}-${c[2]}-${c[3]}`, c])).values(),
  ).slice(0, 70);
  const dayKey = key(date),
    day = data.days[dayKey] || blank(),
    goal = data.goals.find((g) => g.id === selectedGoal) || data.goals[0],
    allSteps = goal ? flatten(goal.steps) : [],
    done = allSteps.filter((s) => s.done).length;
  const weekStart = new Date(date);
  weekStart.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  const weekKey = key(weekStart);
  const updateDay = (change: Partial<Day>) =>
    setData((d) => ({
      ...d,
      days: {
        ...d.days,
        [dayKey]: { ...(d.days[dayKey] || blank()), ...change },
      },
    }));
  const updateGoal = (change: Partial<Goal>) =>
    setData((d) => ({
      ...d,
      goals: d.goals.map((g) => (g.id === goal.id ? { ...g, ...change } : g)),
    }));
  const addTask = () => {
    if (!form.trim()) return;
    updateDay({
      tasks: [...day.tasks, { id: id(), text: form.trim(), done: false }],
    });
    setForm("");
  };
  const moveDate = (delta: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + delta);
    setDate(d);
  };
  const addMoney = (direction: number) => {
    const v = Number(amount);
    if (!(v > 0 && Number.isFinite(v)) || !label.trim()) {
      setToast("Enter a description and a positive amount.");
      return;
    }
    setData((d) => ({
      ...d,
      transactions: [
        ...d.transactions,
        { id: id(), label: label.trim(), amount: v * direction, date: dayKey },
      ],
    }));
    setAmount("");
    setLabel("");
  };
  const income = data.transactions
      .filter((t) => t.amount > 0)
      .reduce((a, t) => a + t.amount, 0),
    spent = -data.transactions
      .filter((t) => t.amount < 0)
      .reduce((a, t) => a + t.amount, 0);
  const categories = Object.entries(
    data.transactions
      .filter((t) => t.amount < 0)
      .reduce(
        (a, t) => ({ ...a, [t.label]: (a[t.label] || 0) - t.amount }),
        {} as Record<string, number>,
      ),
  ).sort((a, b) => b[1] - a[1]);
  const flowEntries: [string, number][] = [
    categories[0] || ["Spending", 0],
    categories[1] || ["Other spending", 0],
    ["Other", categories.slice(2).reduce((a, [, v]) => a + v, 0)],
    ["Left for you", income - spent],
  ];
  const addDeposit = (value: number) => {
    if (!(value > 0 && Number.isFinite(value))) return;
    setData((d) => ({
      ...d,
      savings: d.savings + value,
      deposits: [
        ...d.deposits,
        { id: id(), label: "Deposit", amount: value, date: dayKey },
      ],
    }));
    setAmount("");
  };
  const addTrip = (city: string, state: string, lat: number, lon: number) => {
    if (
      data.trips.some(
        (t) =>
          t.city.toLowerCase() === city.toLowerCase() &&
          t.state === state &&
          Math.abs(t.lat - lat) < 0.001,
      )
    )
      return;
    setData((d) => ({
      ...d,
      trips: [...d.trips, { id: id(), city, state, lat, lon, visited: false }],
    }));
    setSearch("");
  };
  const backup = () => downloadBackup(createBackup(data));
  const yearDays = Array.from(
    {
      length:
        (new Date(date.getFullYear() + 1, 0, 1).getTime() -
          new Date(date.getFullYear(), 0, 1).getTime()) /
        86400000,
    },
    (_, i) => {
      const d = new Date(date.getFullYear(), 0, i + 1);
      return key(d);
    },
  );
  const litDays = yearDays.filter((k) =>
    data.days[k]?.habits.some(Boolean),
  ).length;
  let bestStreak = 0,
    run = 0;
  for (const k of yearDays) {
    run = data.days[k]?.habits.some(Boolean) ? run + 1 : 0;
    bestStreak = Math.max(bestStreak, run);
  }
  let currentStreak = 0;
  const endIndex = yearDays.indexOf(dayKey);
  for (let i = endIndex; i >= 0; i--) {
    if (data.days[yearDays[i]]?.habits.some(Boolean)) currentStreak++;
    else if (i !== endIndex) break;
  }
  const monthDates = Array.from({ length: 42 }, (_, i) => {
    const d = new Date(calMonth.getFullYear(), calMonth.getMonth(), 1);
    d.setDate(1 - ((d.getDay() + 6) % 7) + i);
    return d;
  });
  const progress =
    goal?.unit === "₹"
      ? pct(goal.earned, goal.target)
      : pct(done, allSteps.length);
  const legacyContent = (
    <main
      className={
        "planner year-view-" +
        yearView.toLowerCase() +
        " tab-" +
        tab.toLowerCase().replace(" ", "-") +
        " mood-" +
        date.getDay() +
        " theme-" +
        data.theme.toLowerCase().replaceAll(" ", "-")
      }
    >
      <Scene date={date} data={data} sample={sampleYear && tab === "Year"} />
      <header className="top">
        <button className="wordmark" onClick={() => setTab("Today")}>
          Pratik’s 2027
        </button>
        <nav aria-label="Planner sections">
          {(
            [
              ["Today", "Today"],
              ["Week", "Calendar"],
              ["Year", "Year"],
              ["Vision", "Goals"],
              ["Money", "Savings"],
            ] as const
          ).map(([label, target]) => (
            <button
              key={label}
              aria-current={
                target === tab ||
                (label === "Vision" &&
                  ["Goals", "Gym", "India trips"].includes(tab))
                  ? "page"
                  : undefined
              }
              className={
                target === tab ||
                (label === "Vision" &&
                  ["Goals", "Gym", "India trips"].includes(tab))
                  ? "active"
                  : ""
              }
              onClick={() => {
                setTab(target);
                setAmount("");
                setLabel("");
                setForm("");
              }}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="top-actions">
          <button className="quiet" onClick={() => setFocus(true)}>
            Focus
          </button>
          <button className="quiet" onClick={() => setSettings(true)}>
            Settings
          </button>
        </div>
        <button
          className="backup"
          onClick={backup}
          title="Download a data backup"
        >
          Export data
        </button>
      </header>
      <div className="page-heading">
        <div>
          <p className="overline">
            {tab === "Today"
              ? `${day.habits.filter(Boolean).length} of ${data.habitLabels.length} lights on today`
              : tab === "Goals"
                ? `${done} steps done · ${allSteps.length - done} to go`
                : tab === "Savings"
                  ? "A little closer with every deposit"
                  : tab === "Gym"
                    ? "Your training journal"
                    : tab === "India trips"
                      ? `${data.trips.filter((t) => t.visited).length} cities visited · ${data.trips.length} saved`
                      : tab === "Year"
                        ? "The days add up"
                        : "Make room for your week"}
          </p>
          <h1>
            {tab === "Today" ? (
              <>
                <strong>
                  {date.toLocaleDateString("en-IN", { weekday: "long" })}
                </strong>{" "}
                {date.toLocaleDateString("en-IN", {
                  month: "long",
                  day: "numeric",
                })}
              </>
            ) : tab === "Goals" ? (
              <>
                {goal?.title || "Your goals"}{" "}
                <span>{Math.round(progress)}%</span>
              </>
            ) : tab === "Savings" ? (
              <>
                Room for <strong>what matters.</strong>
              </>
            ) : tab === "Gym" ? (
              <>
                A stronger <strong>you.</strong>
              </>
            ) : tab === "India trips" ? (
              <>
                Somewhere in <strong>India.</strong>
              </>
            ) : tab === "Year" ? (
              <>
                Your year, <strong>{date.getFullYear()}.</strong>
              </>
            ) : (
              <>
                A week <strong>in view.</strong>
              </>
            )}
          </h1>
        </div>
        <div className="date-controls">
          <button aria-label="Previous day" onClick={() => moveDate(-1)}>
            ‹
          </button>
          <input
            type="date"
            aria-label="Selected day"
            value={dayKey}
            onChange={(e) => {
              if (e.target.value)
                setDate(new Date(e.target.value + "T12:00:00"));
            }}
          />
          <button aria-label="Next day" onClick={() => moveDate(1)}>
            ›
          </button>
        </div>
      </div>
      {tab === "Today" && (
        <div className="today-content">
          <div className="sky-caption">
            Each window is a day. Complete a habit to light it up.
          </div>
          <div className="today-bottom">
            <section className="panel-surface habit-card">
              <div className="card-head">
                <h2>Today’s lights</h2>
                <button
                  className="quiet"
                  onClick={() => setEditHabits(!editHabits)}
                >
                  {editHabits ? "Done" : "Edit"}
                </button>
              </div>
              <div className="habits">
                {data.habitLabels.map((h, i) => (
                  <div key={i}>
                    <button
                      className={"habit " + (day.habits[i] ? "on" : "")}
                      aria-pressed={!!day.habits[i]}
                      onClick={() =>
                        updateDay({
                          habits: data.habitLabels.map((_, j) =>
                            j === i ? !day.habits[j] : !!day.habits[j],
                          ),
                        })
                      }
                    >
                      <span>{["♧", "▤", "♨", "♡", "☾"][i]}</span>
                    </button>
                    {editHabits ? (
                      <input
                        aria-label={`Habit ${i + 1}`}
                        value={h}
                        onChange={(e) =>
                          setData((d) => ({
                            ...d,
                            habitLabels: d.habitLabels.map((x, j) =>
                              j === i ? e.target.value : x,
                            ),
                          }))
                        }
                      />
                    ) : (
                      <p>{h}</p>
                    )}
                    <small>
                      {
                        Object.values(data.days).filter((d) => d.habits[i])
                          .length
                      }{" "}
                      days
                    </small>
                  </div>
                ))}
              </div>
            </section>
            <section className="panel-surface water-card">
              <h2>Water</h2>
              <div className="water-flex">
                <div className="water-tube">
                  <div style={{ height: pct(day.water, 8) + "%" }} />
                </div>
                <div>
                  <strong>{day.water}</strong>
                  <p>of 8 glasses</p>
                  <div className="inline">
                    <button
                      className="pill light"
                      onClick={() => updateDay({ water: day.water + 1 })}
                    >
                      Add
                    </button>
                    <button
                      className="pill"
                      disabled={!day.water}
                      onClick={() =>
                        updateDay({ water: Math.max(0, day.water - 1) })
                      }
                    >
                      Undo
                    </button>
                  </div>
                </div>
              </div>
            </section>
            <section className="panel-surface tasks-card">
              <div className="card-head">
                <h2>Top priorities</h2>
                <small>
                  {day.tasks.filter((t) => t.done).length} of {day.tasks.length}
                </small>
              </div>
              <div className="task-scroll">
                {day.tasks.map((t) => (
                  <div className={"task " + (t.done ? "done" : "")} key={t.id}>
                    <input
                      type="checkbox"
                      checked={t.done}
                      aria-label={t.text}
                      onChange={() =>
                        updateDay({
                          tasks: day.tasks.map((x) =>
                            x.id === t.id ? { ...x, done: !x.done } : x,
                          ),
                        })
                      }
                    />
                    <span>{t.text}</span>
                    <button
                      aria-label={"Delete " + t.text}
                      onClick={() =>
                        updateDay({
                          tasks: day.tasks.filter((x) => x.id !== t.id),
                        })
                      }
                    >
                      ×
                    </button>
                  </div>
                ))}
                {!day.tasks.length && (
                  <p className="muted">What needs your attention today?</p>
                )}
              </div>
              <form
                className="input-row"
                onSubmit={(e) => {
                  e.preventDefault();
                  addTask();
                }}
              >
                <input
                  placeholder="Add a priority"
                  aria-label="New priority"
                  value={form}
                  onChange={(e) => setForm(e.target.value)}
                />
                <button className="pill light">Add</button>
              </form>
            </section>
          </div>
          <div className="today-note">
            <span>One line about today</span>
            <input
              aria-label="Daily reflection"
              placeholder="Something to remember…"
              value={day.note}
              onChange={(e) => updateDay({ note: e.target.value })}
            />
          </div>
        </div>
      )}
      {tab === "Goals" && (
        <div className="goals-page">
          <div className="goal-stage">
            <div className="stairs">
              {goal?.steps.map((s, i) => (
                <button
                  className={"stair " + (s.done ? "complete" : "")}
                  key={s.id}
                  style={{ height: 95 + i * 36 }}
                  onClick={() =>
                    updateGoal({
                      steps: goal.steps.map((x) =>
                        x.id === s.id ? { ...x, done: !x.done } : x,
                      ),
                    })
                  }
                >
                  <span className="step-circle">{s.done ? "✓" : i + 1}</span>
                  <span>{s.title}</span>
                  {s.children.length > 0 && (
                    <small>
                      {flatten(s.children).filter((x) => x.done).length}/
                      {flatten(s.children).length} substeps
                    </small>
                  )}
                  {i === goal.steps.length - 1 && <i className="flag">⚑</i>}
                </button>
              ))}
              {!goal?.steps.length && (
                <p>Add your first step to build the staircase.</p>
              )}
            </div>
            {goal?.unit === "₹" && (
              <section className="panel-surface income-jar">
                <div className="mini-jar">
                  <div
                    style={{ height: pct(goal.earned, goal.target) + "%" }}
                  />
                  <span>₹</span>
                </div>
                <div>
                  <small>Freelance earnings</small>
                  <h2>{cash(goal.earned)}</h2>
                  <p>of {cash(goal.target)}</p>
                  <form
                    className="input-row"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const n = Number(amount);
                      if (n > 0 && Number.isFinite(n)) {
                        updateGoal({ earned: goal.earned + n });
                        setAmount("");
                      }
                    }}
                  >
                    <input
                      type="number"
                      min="1"
                      step="any"
                      aria-label="Earnings received"
                      placeholder="Payment received ₹"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                    />
                    <button className="pill light">Add</button>
                  </form>
                </div>
              </section>
            )}
          </div>
          <div className="goal-bottom">
            <div className="goal-tabs">
              {data.goals.map((g) => (
                <button
                  className={
                    "panel-surface goal-chip " +
                    (g.id === goal?.id ? "selected" : "")
                  }
                  key={g.id}
                  onClick={() => setSelectedGoal(g.id)}
                >
                  <span
                    className="ring"
                    style={{
                      background: `conic-gradient(#ddff5c ${g.unit === "₹" ? pct(g.earned, g.target) : pct(flatten(g.steps).filter((s) => s.done).length, flatten(g.steps).length)}%,#ffffff20 0)`,
                    }}
                  >
                    <i>
                      {Math.round(
                        g.unit === "₹"
                          ? pct(g.earned, g.target)
                          : pct(
                              flatten(g.steps).filter((s) => s.done).length,
                              flatten(g.steps).length,
                            ),
                      )}
                    </i>
                  </span>
                  <span>
                    {g.title}
                    <small>
                      {flatten(g.steps).filter((s) => s.done).length} of{" "}
                      {flatten(g.steps).length} steps
                    </small>
                  </span>
                </button>
              ))}
            </div>
            <button className="pill" onClick={() => setEditGoal(true)}>
              Edit goals
            </button>
            <form
              className="input-row new-goal"
              onSubmit={(e) => {
                e.preventDefault();
                if (!form.trim()) return;
                const g: Goal = {
                  id: id(),
                  title: form.trim(),
                  target: 1,
                  earned: 0,
                  unit: "steps",
                  steps: [],
                };
                setData((d) => ({ ...d, goals: [...d.goals, g] }));
                setSelectedGoal(g.id);
                setForm("");
                setEditGoal(true);
              }}
            >
              <input
                placeholder="New goal"
                aria-label="New goal title"
                value={form}
                onChange={(e) => setForm(e.target.value)}
              />
              <button className="pill light">Add</button>
            </form>
          </div>
        </div>
      )}
      {tab === "Savings" && (
        <div className="money-page">
          <div className="elevator-stage">
            <div className="elevator">
              <div className="elevator-grid" />
              <div
                className="lift"
                style={{
                  bottom: `${pct(data.savings, data.savingsTarget) * 0.72 + 4}%`,
                }}
              >
                <div>₹</div>
              </div>
              <div className="lift-cable" />
              <div className="lift-roof" />
            </div>
            <div className="floor-labels">
              {[1, 0.75, 0.5, 0.25, 0].map((n) => (
                <span key={n}>{cash(data.savingsTarget * n)}</span>
              ))}
            </div>
            <p>Your savings, going up.</p>
          </div>
          <div className="money-panels">
            <section className="panel-surface saving-summary">
              <div className="card-head">
                <small>Saved for your next chapter</small>
                <button
                  className="quiet"
                  onClick={() => {
                    setEditGoal(false);
                    setToast("Change the target using the amount field below.");
                  }}
                >
                  Savings target
                </button>
              </div>
              <div className="saving-total">
                <strong>{cash(data.savings)}</strong>
                <p>
                  {cash(Math.max(0, data.savingsTarget - data.savings))} to go
                  <br />
                  <span>
                    {Math.round(pct(data.savings, data.savingsTarget))}% of{" "}
                    {cash(data.savingsTarget)}
                  </span>
                </p>
              </div>
              <div className="inline">
                {[500, 1000, 5000].map((n) => (
                  <button
                    className="pill light"
                    key={n}
                    onClick={() => addDeposit(n)}
                  >
                    + {cash(n)}
                  </button>
                ))}
                <button
                  className="pill"
                  disabled={!data.deposits.length}
                  onClick={() =>
                    setData((d) => ({
                      ...d,
                      savings: Math.max(
                        0,
                        d.savings - (d.deposits.at(-1)?.amount || 0),
                      ),
                      deposits: d.deposits.slice(0, -1),
                    }))
                  }
                >
                  Undo
                </button>
              </div>
              <div className="input-row">
                <input
                  type="number"
                  min="1"
                  aria-label="Savings amount or target"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Custom amount ₹"
                />
                <button
                  className="pill"
                  onClick={() => addDeposit(Number(amount))}
                >
                  Deposit
                </button>
                <button
                  className="pill"
                  onClick={() => {
                    const n = Number(amount);
                    if (n > 0 && Number.isFinite(n)) {
                      setData((d) => ({ ...d, savingsTarget: n }));
                      setAmount("");
                    }
                  }}
                >
                  Set target
                </button>
              </div>
            </section>
            <div className="money-switch inline">
              {["Cashflow", "Investments"].map((v) => (
                <button
                  key={v}
                  className={"pill " + (moneyView === v ? "light" : "")}
                  onClick={() => setMoneyView(v)}
                >
                  {v}
                </button>
              ))}
            </div>
            {moneyView === "Investments" ? (
              <Investments
                holdings={data.holdings}
                year={date.getFullYear()}
                checks={data.investMonths}
                onCheck={(k) =>
                  setData((d) => ({
                    ...d,
                    investMonths: {
                      ...d.investMonths,
                      [k]: !d.investMonths[k],
                    },
                  }))
                }
                change={(holdings) => setData((d) => ({ ...d, holdings }))}
              />
            ) : (
              <section className="panel-surface cashflow">
                <div className="card-head">
                  <h2>
                    You kept {cash(income - spent)} of {cash(income)}
                  </h2>
                  <small>All time</small>
                </div>
                <div className="flow-chart">
                  <div className="flow-source">
                    <small>Came in</small>
                    <strong>{cash(income)}</strong>
                  </div>
                  <svg
                    viewBox="0 0 400 180"
                    aria-label="Income and spending flow"
                  >
                    <defs>
                      <linearGradient id="ribbon">
                        <stop stopColor="#a1b8e7" stopOpacity=".2" />
                        <stop offset="1" stopColor="#9bbdff" />
                      </linearGradient>
                    </defs>
                    {[0, 1, 2, 3].map((i) => (
                      <path
                        key={i}
                        d={`M 6 ${65 + i * 12} C 180 ${65 + i * 12},200 ${15 + i * 45},390 ${15 + i * 45}`}
                        stroke={["#9bbdff", "#93d3c0", "#e6ad84", "#ddff5c"][i]}
                        opacity=".72"
                        strokeWidth={
                          income > 0
                            ? (Math.max(0, flowEntries[i][1]) / income) * 50
                            : 0
                        }
                        fill="none"
                      />
                    ))}
                    <path
                      d="M6 60V122"
                      stroke="white"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="flow-labels">
                    {flowEntries.map(([name, value], i) => (
                      <span key={i}>
                        {name}
                        <b>{cash(value)}</b>
                      </span>
                    ))}
                  </div>
                </div>
                <div className="transactions">
                  {data.transactions
                    .slice(-3)
                    .reverse()
                    .map((t) => (
                      <div key={t.id}>
                        <span>{t.label}</span>
                        <small>{t.date}</small>
                        <b className={t.amount > 0 ? "positive" : ""}>
                          {t.amount > 0 ? "+" : ""}
                          {cash(t.amount)}
                        </b>
                        <button
                          aria-label={"Delete " + t.label}
                          onClick={() =>
                            setData((d) => ({
                              ...d,
                              transactions: d.transactions.filter(
                                (x) => x.id !== t.id,
                              ),
                            }))
                          }
                        >
                          ×
                        </button>
                      </div>
                    ))}
                </div>
                <div className="input-row">
                  <input
                    aria-label="Transaction description"
                    placeholder="What for"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                  />
                  <input
                    aria-label="Transaction amount"
                    type="number"
                    min="1"
                    placeholder="Amount ₹"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                  <button className="pill light" onClick={() => addMoney(-1)}>
                    Money out
                  </button>
                  <button className="pill" onClick={() => addMoney(1)}>
                    Money in
                  </button>
                </div>
              </section>
            )}
          </div>
        </div>
      )}
      {tab === "Calendar" && (
        <div className="calendar-page">
          <section className="panel-surface calendar">
            <div className="card-head">
              <button
                className="pill"
                onClick={() =>
                  setCalMonth(
                    new Date(
                      calMonth.getFullYear(),
                      calMonth.getMonth() - 1,
                      1,
                    ),
                  )
                }
              >
                ‹
              </button>
              <h2>
                {calMonth.toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>
              <button
                className="pill"
                onClick={() =>
                  setCalMonth(
                    new Date(
                      calMonth.getFullYear(),
                      calMonth.getMonth() + 1,
                      1,
                    ),
                  )
                }
              >
                ›
              </button>
            </div>
            <div className="inline calendar-view-toggle">
              {["Month", "Week"].map((v) => (
                <button
                  className={"pill " + (calendarView === v ? "light" : "")}
                  key={v}
                  onClick={() => setCalendarView(v)}
                >
                  {v}
                </button>
              ))}
            </div>
            {calendarView === "Week" ? (
              <div className="week-overview">
                {Array.from({ length: 7 }, (_, i) => {
                  const d = new Date(weekStart);
                  d.setDate(weekStart.getDate() + i);
                  const k = key(d);
                  return (
                    <button
                      key={k}
                      className={k === dayKey ? "selected" : ""}
                      onClick={() => setDate(d)}
                    >
                      <small>
                        {d.toLocaleDateString("en-IN", { weekday: "short" })}
                      </small>
                      <strong>{d.getDate()}</strong>
                      <div>
                        {(data.schedule[k] || []).map((b, j) => (
                          <p key={j}>
                            <b>{b.time}</b>
                            {b.text || "Untitled block"}
                          </p>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="calendar-grid">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                  <small key={d}>{d}</small>
                ))}
                {monthDates.map((d) => (
                  <button
                    className={
                      (d.getMonth() !== calMonth.getMonth() ? "faded " : "") +
                      (key(d) === dayKey ? "selected" : "")
                    }
                    key={key(d)}
                    onClick={() => setDate(d)}
                  >
                    <b>{d.getDate()}</b>
                    <span>
                      {data.days[key(d)]?.habits.filter(Boolean).length || 0}{" "}
                      lights
                    </span>
                    {data.days[key(d)]?.tasks.length > 0 && <i />}
                  </button>
                ))}
              </div>
            )}
          </section>
          <section className="panel-surface day-plan">
            <h2>
              {date.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "short",
              })}
            </h2>
            <label>
              Weekly intention
              <textarea
                value={data.intentions[weekKey] || ""}
                onChange={(e) =>
                  setData((d) => ({
                    ...d,
                    intentions: { ...d.intentions, [weekKey]: e.target.value },
                  }))
                }
                placeholder="What matters this week?"
              />
            </label>
            <div className="card-head">
              <h2>Time blocks</h2>
              <button
                className="pill"
                onClick={() =>
                  setData((d) => ({
                    ...d,
                    schedule: {
                      ...d.schedule,
                      [dayKey]: [
                        ...(d.schedule[dayKey] || []),
                        { time: "09:00", text: "" },
                      ],
                    },
                  }))
                }
              >
                Add block
              </button>
            </div>
            <div className="block-list">
              {(data.schedule[dayKey] || []).map((b, i) => (
                <div
                  className="input-row time-block"
                  key={i}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData("text/plain", String(i))
                  }
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const from = Number(e.dataTransfer.getData("text/plain"));
                    if (
                      !Number.isInteger(from) ||
                      from < 0 ||
                      from >= (data.schedule[dayKey] || []).length
                    )
                      return;
                    const blocks = [...(data.schedule[dayKey] || [])];
                    const [moved] = blocks.splice(from, 1);
                    blocks.splice(i, 0, moved);
                    setData((d) => ({
                      ...d,
                      schedule: { ...d.schedule, [dayKey]: blocks },
                    }));
                  }}
                >
                  <span className="drag-handle" title="Drag to reorder">
                    ⠿
                  </span>
                  <input
                    type="time"
                    aria-label="Block time"
                    value={b.time}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        schedule: {
                          ...d.schedule,
                          [dayKey]: d.schedule[dayKey].map((x, j) =>
                            j === i ? { ...x, time: e.target.value } : x,
                          ),
                        },
                      }))
                    }
                  />
                  <input
                    aria-label="Block activity"
                    placeholder="Activity"
                    value={b.text}
                    onChange={(e) =>
                      setData((d) => ({
                        ...d,
                        schedule: {
                          ...d.schedule,
                          [dayKey]: d.schedule[dayKey].map((x, j) =>
                            j === i ? { ...x, text: e.target.value } : x,
                          ),
                        },
                      }))
                    }
                  />
                  <button
                    aria-label="Delete time block"
                    onClick={() =>
                      setData((d) => ({
                        ...d,
                        schedule: {
                          ...d.schedule,
                          [dayKey]: d.schedule[dayKey].filter(
                            (_, j) => j !== i,
                          ),
                        },
                      }))
                    }
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <label>
              Daily reflection
              <textarea
                value={day.note}
                onChange={(e) => updateDay({ note: e.target.value })}
                placeholder="How was today?"
              />
            </label>
          </section>
        </div>
      )}
      {(tab === "India trips" || tab === "Goals") && (
        <div className="travel-page">
          <h2 className="india-section-title">India trips</h2>
          <section className="panel-surface map-panel">
            <div className="card-head">
              <h2>The places you’ll remember</h2>
              <small>India</small>
            </div>
            <svg
              viewBox="0 0 600 600"
              className="india-map"
              aria-label="Geographic map of India"
            >
              <defs>
                <linearGradient id="mapFill" x2=".8" y2="1">
                  <stop stopColor="#cedaff" stopOpacity=".38" />
                  <stop offset="1" stopColor="#8bb9df" stopOpacity=".1" />
                </linearGradient>
              </defs>
              {geo.flatMap((poly, pi) =>
                poly.map((ring, ri) => (
                  <path
                    key={`${pi}-${ri}`}
                    d={
                      ring
                        .map(
                          (p, i) =>
                            `${i ? "L" : "M"}${(p[0] - 67) * 17},${(37 - p[1]) * 18}`,
                        )
                        .join(" ") + "Z"
                    }
                    fill="url(#mapFill)"
                    stroke="#cee4f8"
                    strokeWidth=".8"
                  />
                )),
              )}
              {cities.map((c) => (
                <circle
                  key={c[0]}
                  cx={(c[3] - 67) * 17}
                  cy={(37 - c[2]) * 18}
                  r="2"
                  fill="#c6d9f3"
                  opacity=".3"
                />
              ))}
              {data.trips.map((t) => (
                <g
                  key={t.id}
                  transform={`translate(${(t.lon - 67) * 17},${(37 - t.lat) * 18})`}
                >
                  <circle
                    r="8"
                    fill={t.visited ? "#f5ca85" : "#c1dfff"}
                    opacity=".2"
                  />
                  <circle r="3.5" fill={t.visited ? "#f5ca85" : "#c1dfff"} />
                  <text x="10" y="4" fill="white" fontSize="11">
                    {t.city}
                  </text>
                </g>
              ))}
            </svg>
            <small className="map-credit">
              Natural Earth map · GeoNames places (CC BY 4.0) · boundaries
              reflect the source dataset.
            </small>
          </section>
          <section className="panel-surface destinations">
            <h2>Where to next?</h2>
            <input
              aria-label="Search Indian cities"
              placeholder="Search Indian cities and towns"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className="city-results">
              {uniquePlaces.map((c) => (
                <button
                  key={`${c[0]}-${c[2]}-${c[3]}`}
                  onClick={() => addTrip(c[0], c[1], c[2], c[3])}
                >
                  <span>
                    {c[0]}
                    <small>{c[1]}</small>
                  </span>
                  <b>＋</b>
                </button>
              ))}
            </div>
            <small className="places-status">
              {placeLoading
                ? "Searching the place catalogue…"
                : search
                  ? `${uniquePlaces.length} results shown · refine the name to narrow your search`
                  : "7,391 populated places · type a city name for wider search"}
            </small>
            <details className="custom-city">
              <summary>Add another Indian city</summary>
              <div className="input-row">
                <input
                  aria-label="City name"
                  value={tripCity}
                  onChange={(e) => setTripCity(e.target.value)}
                  placeholder="City"
                />
                <input
                  aria-label="State"
                  value={tripState}
                  onChange={(e) => setTripState(e.target.value)}
                  placeholder="State"
                />
              </div>
              <div className="input-row">
                <input
                  type="number"
                  aria-label="Latitude"
                  value={tripLat}
                  onChange={(e) => setTripLat(e.target.value)}
                  placeholder="Latitude"
                />
                <input
                  type="number"
                  aria-label="Longitude"
                  value={tripLon}
                  onChange={(e) => setTripLon(e.target.value)}
                  placeholder="Longitude"
                />
                <button
                  className="pill"
                  onClick={() => {
                    const a = Number(tripLat),
                      b = Number(tripLon);
                    if (
                      !tripCity.trim() ||
                      !tripState.trim() ||
                      !tripLat ||
                      !tripLon ||
                      a < 6 ||
                      a > 37 ||
                      b < 68 ||
                      b > 98
                    ) {
                      setToast(
                        "Enter an Indian city, state and valid coordinates.",
                      );
                      return;
                    }
                    addTrip(tripCity.trim(), tripState.trim(), a, b);
                    setTripCity("");
                    setTripState("");
                    setTripLat("");
                    setTripLon("");
                  }}
                >
                  Add
                </button>
              </div>
            </details>
            <h3>Your destinations</h3>
            <div className="saved-trips">
              {data.trips.map((t) => (
                <div key={t.id}>
                  <input
                    type="checkbox"
                    checked={t.visited}
                    aria-label={"Visited " + t.city}
                    onChange={() =>
                      setData((d) => ({
                        ...d,
                        trips: d.trips.map((x) =>
                          x.id === t.id ? { ...x, visited: !x.visited } : x,
                        ),
                      }))
                    }
                  />
                  <span>
                    {t.city}
                    <small>{t.visited ? "Visited" : t.state}</small>
                  </span>
                  <button
                    aria-label={"Remove " + t.city}
                    onClick={() =>
                      setData((d) => ({
                        ...d,
                        trips: d.trips.filter((x) => x.id !== t.id),
                      }))
                    }
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
      {tab === "Year" && (
        <div className="year-page">
          <div className="year-view-toggle inline">
            {["City", "Calendar", "Letter"].map((v) => (
              <button
                className={"pill " + (yearView === v ? "light" : "")}
                key={v}
                onClick={() => setYearView(v)}
              >
                {v}
              </button>
            ))}
          </div>
          {yearView === "Letter" ? (
            <Letter
              text={data.letter}
              date={data.letterDate}
              change={(letter, letterDate) =>
                setData((d) => ({ ...d, letter, letterDate }))
              }
            />
          ) : yearView === "City" ? (
            <div className="year-city-space">
              <span>
                {sampleYear
                  ? "Sample-year preview · simulated lights, your data is unchanged."
                  : `One window for every day. ${litDays} lit so far.`}
              </span>
            </div>
          ) : (
            <section className="panel-surface year-calendar">
              <div className="card-head">
                <h2>Every light is a day you showed up.</h2>
                <div className="inline">
                  <button
                    className="pill"
                    onClick={() =>
                      setDate(
                        new Date(
                          date.getFullYear() - 1,
                          date.getMonth(),
                          date.getDate(),
                        ),
                      )
                    }
                  >
                    ‹
                  </button>
                  <button
                    className="pill"
                    onClick={() =>
                      setDate(
                        new Date(
                          date.getFullYear() + 1,
                          date.getMonth(),
                          date.getDate(),
                        ),
                      )
                    }
                  >
                    ›
                  </button>
                </div>
              </div>
              <div className="year-months">
                {months.map((m, i) => (
                  <div key={m}>
                    <h3>{m}</h3>
                    <div>
                      {Array.from(
                        {
                          length: new Date(
                            date.getFullYear(),
                            i + 1,
                            0,
                          ).getDate(),
                        },
                        (_, j) => {
                          const d = new Date(date.getFullYear(), i, j + 1),
                            v =
                              data.days[key(d)]?.habits.filter(Boolean)
                                .length || 0;
                          return (
                            <button
                              title={`${key(d)} · ${v} habits`}
                              aria-label={`${key(d)} ${v} habits`}
                              key={j}
                              style={{
                                background: v
                                  ? `rgba(221,255,92,${0.25 + v * 0.15})`
                                  : undefined,
                              }}
                              onClick={() => {
                                setDate(d);
                                setTab("Today");
                              }}
                            />
                          );
                        },
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
          <div className="year-rhythm">
            <section className="panel-surface streak-summary">
              <div>
                <strong>{litDays}</strong>
                <small>days lit</small>
              </div>
              <div>
                <strong>{currentStreak}</strong>
                <small>current streak</small>
              </div>
              <div>
                <strong>{bestStreak}</strong>
                <small>best streak</small>
              </div>
            </section>
            <section className="panel-surface habit-summary">
              {data.habitLabels.map((h, i) => {
                const n = yearDays.filter(
                  (k) => data.days[k]?.habits[i],
                ).length;
                return (
                  <div key={i}>
                    <span>{h}</span>
                    <div>
                      <i
                        style={{
                          width:
                            pct(
                              n,
                              Math.max(
                                1,
                                yearDays.filter((k) => k <= dayKey).length,
                              ),
                            ) + "%",
                        }}
                      />
                    </div>
                    <small>{n} days</small>
                  </div>
                );
              })}
            </section>
          </div>
          <div className="year-summary">
            {[
              [
                "Habits completed",
                Object.entries(data.days)
                  .filter(([k]) => k.startsWith(String(date.getFullYear())))
                  .reduce((a, [, d]) => a + d.habits.filter(Boolean).length, 0),
              ],
              [
                "Workouts",
                data.workouts.filter((w) =>
                  w.date.startsWith(String(date.getFullYear())),
                ).length,
              ],
              [
                "Goal steps complete",
                data.goals.reduce(
                  (a, g) => a + flatten(g.steps).filter((s) => s.done).length,
                  0,
                ),
              ],
              [
                "Freelance earned",
                cash(
                  data.goals
                    .filter((g) => g.unit === "₹")
                    .reduce((a, g) => a + g.earned, 0),
                ),
              ],
              ["Saved", cash(data.savings)],
              ["Cities visited", data.trips.filter((t) => t.visited).length],
            ].map(([a, b]) => (
              <section className="panel-surface" key={a}>
                <small>{a}</small>
                <strong>{b}</strong>
              </section>
            ))}
          </div>
          <small className="year-footnote">
            Habits and workouts use the selected year. Goals, earnings, savings
            and cities show lifetime totals.
          </small>
        </div>
      )}
      {tab === "Goals" && (
        <Letter
          text={data.letter}
          date={data.letterDate}
          change={(letter, letterDate) =>
            setData((d) => ({ ...d, letter, letterDate }))
          }
        />
      )}
      <footer>
        <span>daylight / personal planner</span>
        <span>
          {loaded
            ? saved
              ? "Saved in this browser"
              : "Storage is full — export a backup"
            : "Loading saved data…"}
        </span>
        <label className="import-label">
          Import backup
          <input
            type="file"
            accept="application/json"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                const b = JSON.parse(await f.text());
                if (
                  !b.days ||
                  !Array.isArray(b.goals) ||
                  !Array.isArray(b.workouts) ||
                  !Array.isArray(b.transactions) ||
                  !Array.isArray(b.trips) ||
                  !Array.isArray(b.deposits) ||
                  !Array.isArray(b.habitLabels) ||
                  typeof b.savings !== "number" ||
                  !b.schedule ||
                  !b.intentions
                )
                  throw Error();
                if (
                  !confirm(
                    "Replace current planner data with this backup? Export your current data first if you need it.",
                  )
                )
                  return;
                setData({ ...base, ...b });
                setToast("Backup imported.");
              } catch {
                setToast("That file is not a valid Daylight backup.");
              }
              e.target.value = "";
            }}
          />
        </label>
      </footer>
      {toast && (
        <div className="toast" role="status">
          {toast}
          <button
            aria-label="Dismiss notification"
            onClick={() => setToast("")}
          >
            ×
          </button>
        </div>
      )}
      {editGoal && (
        <div className="modal-backdrop" onClick={() => setEditGoal(false)}>
          <section
            className="panel-surface modal"
            role="dialog"
            aria-modal="true"
            aria-label="Edit goal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-head">
              <h2>Edit goal</h2>
              <button className="pill" onClick={() => setEditGoal(false)}>
                Done
              </button>
            </div>
            {goal && (
              <>
                <label>
                  Goal title
                  <input
                    value={goal.title}
                    onChange={(e) => updateGoal({ title: e.target.value })}
                  />
                </label>
                <div className="input-row">
                  <label>
                    Target
                    <input
                      type="number"
                      min="1"
                      value={goal.target}
                      onChange={(e) =>
                        updateGoal({
                          target: Math.max(1, Number(e.target.value)),
                        })
                      }
                    />
                  </label>
                  <label>
                    Unit
                    <select
                      value={goal.unit}
                      onChange={(e) => updateGoal({ unit: e.target.value })}
                    >
                      <option>steps</option>
                      <option>₹</option>
                      <option>weeks</option>
                      <option>cities</option>
                    </select>
                  </label>
                </div>
                <h3>Steps and nested subgoals</h3>
                <Steps
                  items={goal.steps}
                  onChange={(steps) => updateGoal({ steps })}
                />
                <button
                  className="pill light"
                  onClick={() =>
                    updateGoal({
                      steps: [
                        ...goal.steps,
                        {
                          id: id(),
                          title: "New step",
                          done: false,
                          children: [],
                        },
                      ],
                    })
                  }
                >
                  Add step
                </button>
                <button
                  className="quiet danger"
                  onClick={() => {
                    if (!confirm("Delete this goal and its subgoals?")) return;
                    setData((d) => ({
                      ...d,
                      goals: d.goals.filter((g) => g.id !== goal.id),
                    }));
                    setEditGoal(false);
                  }}
                >
                  Delete goal
                </button>
              </>
            )}
          </section>
        </div>
      )}
      <FocusTimer open={focus} onClose={() => setFocus(false)} />
      {settings && (
        <div className="modal-backdrop" onClick={() => setSettings(false)}>
          <section
            className="panel-surface modal settings-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Planner settings"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="card-head">
              <h2>Planner settings</h2>
              <button className="pill" onClick={() => setSettings(false)}>
                Done
              </button>
            </div>
            <p className="muted">Dark and green appearance.</p>
            <label className="sample-toggle">
              <input
                type="checkbox"
                checked={sampleYear}
                onChange={(e) => setSampleYear(e.target.checked)}
              />{" "}
              Sample-year city preview
            </label>
            <p className="muted">
              Lights every window in the Year city view. It does not add entries
              or change your progress.
            </p>
            <button className="pill" onClick={backup}>
              Export a backup
            </button>
            <p className="muted">
              Data is saved in this browser. Import a backup using the footer.
            </p>
          </section>
        </div>
      )}
    </main>
  );
  return (
    <UnifiedPlanner
      key={restoreEpoch}
      onRestore={(parsed) => {
        const restored = applyBackup(data, parsed) as Data;
        localStorage.setItem("daylight-planner-v1", JSON.stringify(restored));
        localStorage.removeItem("pratik-today-design-v2");
        localStorage.removeItem("pratik-original-2027");
        localStorage.setItem("pratik-original-2027-snd", "0");
        localStorage.setItem(
          "pratik-original-2027-theme",
          restored.reference?.sky?.id || "lime",
        );
        setData(restored);
        setTab("Today");
        setDate(new Date());
        setRestoreEpoch((x) => x + 1);
      }}
      tab={tab}
      date={key(date) === key(new Date()) ? undefined : key(date)}
      state={data}
      ready={loaded}
      legacy={legacyContent}
      onTab={(target, selected) => {
        if (selected) setDate(new Date(selected + "T12:00:00"));
        setTab(target);
      }}
      onToday={(snapshot) =>
        setData((previous) => mergeTodayState(previous, snapshot))
      }
      onReference={(snapshot) =>
        setData((previous) => mergeReferenceState(previous, snapshot))
      }
      onExport={backup}
    />
  );
}
