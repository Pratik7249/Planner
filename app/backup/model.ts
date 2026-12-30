import {
  isTodaySnapshot,
  mergeTodayState,
  type HostPlannerState,
  type HostStep,
  type TodaySnapshot,
} from "../today/state";
import { mergeReferenceState } from "../reference/state";
import type { ReferenceSnapshot } from "../reference/ReferenceView";
export type ParsedBackup = {
  kind: "full" | "original" | "today";
  value: Record<string, any>;
  label: string;
  createdAt?: string;
};
const obj = (x: unknown): x is Record<string, any> =>
  !!x && typeof x === "object" && !Array.isArray(x);
function safeTree(value: unknown, depth = 0): boolean {
  if (depth > 60) return false;
  if (typeof value === "number") return Number.isFinite(value);
  if (Array.isArray(value)) return value.every((v) => safeTree(v, depth + 1));
  if (obj(value))
    return Object.entries(value).every(
      ([k, v]) =>
        !["__proto__", "prototype", "constructor"].includes(k) &&
        safeTree(v, depth + 1),
    );
  return (
    value === null || ["string", "boolean", "undefined"].includes(typeof value)
  );
}
function stepsValid(steps: unknown): boolean {
  return (
    Array.isArray(steps) &&
    steps.every(
      (s) =>
        obj(s) &&
        typeof s.id === "string" &&
        typeof s.title === "string" &&
        typeof s.done === "boolean" &&
        stepsValid(s.children),
    )
  );
}
function fullValid(v: unknown): v is Record<string, any> {
  return (
    obj(v) &&
    Array.isArray(v.goals) &&
    v.goals.every(
      (g) =>
        obj(g) &&
        typeof g.id === "string" &&
        typeof g.title === "string" &&
        typeof g.unit === "string" &&
        typeof g.target === "number" &&
        typeof g.earned === "number" &&
        stepsValid(g.steps),
    ) &&
    obj(v.days) &&
    Object.values(v.days).every(
      (d) =>
        obj(d) &&
        Array.isArray(d.habits) &&
        d.habits.every((h) => typeof h === "boolean") &&
        typeof d.water === "number" &&
        typeof d.note === "string" &&
        Array.isArray(d.tasks) &&
        d.tasks.every(
          (t) =>
            obj(t) &&
            typeof t.id === "string" &&
            typeof t.text === "string" &&
            typeof t.done === "boolean",
        ),
    ) &&
    obj(v.schedule) &&
    Object.values(v.schedule).every(
      (a) =>
        Array.isArray(a) &&
        a.every(
          (b) =>
            obj(b) && typeof b.time === "string" && typeof b.text === "string",
        ),
    ) &&
    Array.isArray(v.workouts) &&
    v.workouts.every(
      (w) =>
        obj(w) &&
        typeof w.id === "string" &&
        typeof w.date === "string" &&
        typeof w.split === "string" &&
        typeof w.minutes === "number" &&
        Array.isArray(w.muscles) &&
        Array.isArray(w.exercises) &&
        typeof w.notes === "string",
    ) &&
    Array.isArray(v.trips) &&
    v.trips.every(
      (t) =>
        obj(t) &&
        typeof t.id === "string" &&
        typeof t.city === "string" &&
        typeof t.state === "string" &&
        typeof t.lat === "number" &&
        typeof t.lon === "number" &&
        typeof t.visited === "boolean",
    ) &&
    Array.isArray(v.transactions) &&
    v.transactions.every(
      (t) =>
        obj(t) &&
        typeof t.id === "string" &&
        typeof t.label === "string" &&
        typeof t.amount === "number" &&
        typeof t.date === "string",
    ) &&
    Array.isArray(v.deposits) &&
    typeof v.savings === "number" &&
    typeof v.savingsTarget === "number" &&
    Array.isArray(v.habitLabels) &&
    v.habitLabels.every((h) => typeof h === "string") &&
    obj(v.intentions) &&
    (!v.today || isTodaySnapshot(v.today)) &&
    (!v.reference ||
      (obj(v.reference) &&
        obj(v.reference.records) &&
        obj(v.reference.sky) &&
        Array.isArray(v.reference.sky.colors) &&
        typeof v.reference.sound === "string"))
  );
}
export function createBackup(state: unknown) {
  return {
    format: "pratik-planner-backup",
    version: 1,
    createdAt: new Date().toISOString(),
    planner: structuredClone(state),
  };
}
export function parseBackup(raw: unknown): ParsedBackup {
  if (!safeTree(raw))
    throw new Error("This backup contains invalid data. Nothing was changed.");
  if (obj(raw) && raw.format === "pratik-planner-backup") {
    if (raw.version !== 1)
      throw new Error("This backup version is not supported.");
    if (!fullValid(raw.planner))
      throw new Error(
        "This file is not a valid full planner backup. Nothing was changed.",
      );
    return {
      kind: "full",
      value: raw.planner,
      label: "Full planner backup",
      createdAt: typeof raw.createdAt === "string" ? raw.createdAt : undefined,
    };
  }
  if (fullValid(raw))
    return {
      kind: "full",
      value: raw,
      label: "Full planner backup (earlier format)",
    };
  if (isTodaySnapshot(raw))
    return { kind: "today", value: raw, label: "Today-only backup" };
  if (obj(raw) && obj(raw.backup2027)) {
    const entries = Object.entries(raw.backup2027);
    if (
      !entries.length ||
      !entries.every(
        ([k, v]) =>
          /^(setup|goals|balance|notes|letter|money|places|list27|dates|past|(month|cal)-\d{4}-\d{2}|(day|week)-\d{4}-\d{2}-\d{2})$/.test(
            k,
          ) && obj(v),
      )
    )
      throw new Error("This original Focus backup has invalid records.");
    if (raw.backup2027.goals && !Array.isArray(raw.backup2027.goals.g))
      throw new Error("The original backup has an invalid goal list.");
    for (const [k, v] of entries)
      if (
        k.startsWith("week-") &&
        (!Array.isArray(v.b) ||
          !v.b.every(
            (b: unknown) =>
              obj(b) &&
              typeof b.t === "string" &&
              typeof b.id === "string" &&
              typeof b.d === "number" &&
              typeof b.s === "number" &&
              typeof b.l === "number",
          ))
      )
        throw new Error("The original backup has invalid week blocks.");
    if (raw.backup2027.money?.p && !Array.isArray(raw.backup2027.money.p))
      throw new Error("The original backup has invalid savings jars.");
    return {
      kind: "original",
      value: raw.backup2027,
      label: "Original Focus 2027 backup",
    };
  }
  throw new Error(
    "Choose a planner JSON backup, not an HTML file or project ZIP. Nothing was changed.",
  );
}
export function applyBackup<T extends HostPlannerState & Record<string, any>>(
  current: T,
  backup: ParsedBackup,
): T {
  if (backup.kind === "full") {
    const v = structuredClone(backup.value);
    return {
      ...current,
      ...v,
      today: v.today,
      reference: v.reference,
      holdings: v.holdings || [],
      investMonths: v.investMonths || {},
      letter: v.letter || "",
      letterDate: v.letterDate || "2027-12-31",
    } as T;
  }
  if (backup.kind === "today")
    return mergeTodayState(
      current,
      structuredClone(backup.value) as TodaySnapshot,
    );
  const records = structuredClone(backup.value),
    base = { ...current, days: { ...current.days }, today: undefined };
  const h = records.setup?.habits;
  if (Array.isArray(h) && h.length)
    base.habitLabels = h
      .filter((x: any) => obj(x) && typeof x.t === "string")
      .map((x: any) => x.t);
  for (const key of Object.keys(records))
    if (key.startsWith("day-") && !base.days[key.slice(4)])
      base.days[key.slice(4)] = { habits: [], water: 0, tasks: [], note: "" };
  if (records.goals?.g)
    base.goals = records.goals.g
      .filter(
        (g: any) =>
          obj(g) && typeof g.id === "string" && typeof g.t === "string",
      )
      .map((g: any) => {
        const existing = current.goals.find((x) => x.id === g.id);
        return {
          ...existing,
          id: g.id,
          title: g.t,
          unit: existing?.unit || "steps",
          target: (existing as any)?.target || Math.max(1, g.s?.length || 0),
          earned: (existing as any)?.earned || 0,
          steps: (g.s || [])
            .filter((s: any) => obj(s) && typeof s.t === "string")
            .map(
              (s: any) =>
                ({
                  id: String(
                    s.id || globalThis.crypto?.randomUUID?.() || Math.random(),
                  ),
                  title: s.t,
                  done: !!s.d,
                  children: [],
                }) as HostStep,
            ),
        };
      });
  const snapshot: ReferenceSnapshot = {
    records,
    sky: {
      id:
        typeof records.setup?.theme === "string" ? records.setup.theme : "lime",
      name: "Restored sky",
      colors: [
        "#0c0e0b",
        "#3b452b",
        "#c7e56a",
        "#f8ffdc",
        "#dcfa6a",
        "#4c5937",
        "#252c1d",
        "#090b08",
      ],
    },
    sound: "off",
  };
  return mergeReferenceState(base, snapshot) as T;
}
export function downloadBackup(payload: unknown, name?: string) {
  const data = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    }),
    url = URL.createObjectURL(data),
    a = document.createElement("a");
  a.href = url;
  a.download =
    name ||
    "pratik-2027-backup-" +
      new Date().toISOString().replace(/[:.]/g, "-") +
      ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
