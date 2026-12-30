/** Shared state contract for the reviewed Today view and the existing planner. */
export type TodayHabit = {
  id: string;
  title: string;
  target: number;
  when: string;
  link: string;
};
export type TodayPriority = {
  text: string;
  done: boolean;
  source: {
    goalId: string;
    stepId: string | null;
    title: string;
    complete?: boolean;
  } | null;
};
export type TodayDay = {
  checks: Record<string, boolean>;
  water: number;
  sleep: number;
  reading: number;
  training: { type: string; minutes: number; notes: string } | null;
  reflection: string;
  priorities: TodayPriority[];
};
export type TodayEvent = {
  id: string;
  date: string;
  time: string;
  duration: number;
  title: string;
  color?: string;
  example?: boolean;
  remoteOnly?: boolean;
  googleId?: string;
  googleStatus?: string;
  [key: string]: unknown;
};
export type TodaySnapshot = {
  version: number;
  habits: TodayHabit[];
  days: Record<string, TodayDay>;
  events: TodayEvent[];
  goals: {
    id: string;
    title: string;
    area: string;
    steps: { id: string; title: string; done: boolean }[];
  }[];
  inbox: { id: string; text: string }[];
  calendar?: Record<string, unknown>;
  [key: string]: unknown;
};
export type HostStep = {
  id: string;
  title: string;
  done: boolean;
  children: HostStep[];
};
export type HostGoal = {
  id: string;
  title: string;
  unit: string;
  steps: HostStep[];
};
export type HostScheduleBlock = {
  time: string;
  text: string;
  id?: string;
  duration?: number;
  color?: string;
};
export type HostPlannerState = {
  today?: TodaySnapshot;
  reference?: { sky?: { id: string; name: string; colors: string[] } };
  goals: HostGoal[];
  habitLabels: string[];
  days: Record<
    string,
    {
      habits: boolean[];
      water: number;
      tasks: { id: string; text: string; done: boolean }[];
      note: string;
    }
  >;
  schedule: Record<string, HostScheduleBlock[]>;
  workouts: {
    id: string;
    date: string;
    split: string;
    muscles: string[];
    minutes: number;
    exercises: { name: string; sets: number; reps: number; weight: number }[];
    notes: string;
  }[];
};
const object = (x: unknown): x is Record<string, unknown> =>
  typeof x === "object" && x !== null && !Array.isArray(x);
const finite = (x: unknown): x is number =>
  typeof x === "number" && Number.isFinite(x) && x >= 0;
export function isTodaySnapshot(x: unknown): x is TodaySnapshot {
  if (
    !object(x) ||
    x.version !== 2 ||
    !Array.isArray(x.habits) ||
    !object(x.days) ||
    !Array.isArray(x.events) ||
    !Array.isArray(x.goals) ||
    !Array.isArray(x.inbox)
  )
    return false;
  if (
    !x.habits.every(
      (h) =>
        object(h) &&
        ["id", "title", "when", "link"].every(
          (k) => typeof h[k] === "string",
        ) &&
        finite(h.target),
    )
  )
    return false;
  if (
    !Object.entries(x.days).every(
      ([date, d]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        object(d) &&
        object(d.checks) &&
        Object.values(d.checks).every((v) => typeof v === "boolean") &&
        finite(d.water) &&
        finite(d.sleep) &&
        finite(d.reading) &&
        typeof d.reflection === "string" &&
        Array.isArray(d.priorities) &&
        d.priorities.length === 3 &&
        d.priorities.every(
          (p) =>
            object(p) &&
            typeof p.text === "string" &&
            typeof p.done === "boolean" &&
            (p.source === null ||
              (object(p.source) &&
                typeof p.source.goalId === "string" &&
                (p.source.stepId === null ||
                  typeof p.source.stepId === "string"))),
        ) &&
        (d.training === null ||
          (object(d.training) &&
            typeof d.training.type === "string" &&
            finite(d.training.minutes) &&
            typeof d.training.notes === "string")),
    )
  )
    return false;
  if (
    !x.events.every(
      (e) =>
        object(e) &&
        typeof e.id === "string" &&
        typeof e.title === "string" &&
        typeof e.date === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(e.date) &&
        typeof e.time === "string" &&
        /^\d{2}:\d{2}$/.test(e.time) &&
        finite(e.duration),
    )
  )
    return false;
  if (
    !x.goals.every(
      (g) =>
        object(g) &&
        typeof g.id === "string" &&
        typeof g.title === "string" &&
        Array.isArray(g.steps) &&
        g.steps.every(
          (s) =>
            object(s) &&
            typeof s.id === "string" &&
            typeof s.title === "string" &&
            typeof s.done === "boolean",
        ),
    )
  )
    return false;
  return x.inbox.every(
    (n) => object(n) && typeof n.id === "string" && typeof n.text === "string",
  );
}
export function mergeTodayState<T extends HostPlannerState>(
  previous: T,
  today: TodaySnapshot,
): T {
  const days = { ...previous.days };
  for (const [date, d] of Object.entries(today.days)) {
    const prior = days[date];
    const extras = (prior?.tasks || []).filter(
      (t) =>
        !t.id.startsWith("today-priority-") &&
        !d.priorities.some((p) => p.text === t.text),
    );
    days[date] = {
      ...prior,
      habits: today.habits.map((h) =>
        typeof d.checks[h.id] === "boolean"
          ? d.checks[h.id]
          : h.link === "water"
            ? d.water >= 14
            : h.link === "reading"
              ? d.reading >= 10
              : h.link === "training"
                ? !!d.training
                : false,
      ),
      water: d.water,
      tasks: [
        ...d.priorities
          .filter((p) => p.text.trim())
          .map((p, i) => ({
            id: `today-priority-${date}-${i}`,
            text: p.text,
            done: p.done,
          })),
        ...extras,
      ],
      note: d.reflection,
    };
  }
  // Only synchronize steps linked to Today priorities. Unrelated goals and nested steps are preserved.
  const completions = new Map<string, boolean>();
  for (const d of Object.values(today.days))
    for (const p of d.priorities)
      if (p.source?.stepId)
        completions.set(p.source.goalId + "|" + p.source.stepId, p.done);
  const mapSteps = (goalId: string, steps: HostStep[]): HostStep[] =>
    steps.map((s) => ({
      ...s,
      done: completions.get(goalId + "|" + s.id) ?? s.done,
      children: mapSteps(goalId, s.children || []),
    }));
  const goals = previous.goals.map((g) => ({
    ...g,
    steps: mapSteps(g.id, g.steps),
  }));
  const schedule = { ...previous.schedule };
  const allDates = new Set([
    ...(previous.today?.events || []).map((e) => e.date),
    ...today.events.map((e) => e.date),
  ]);
  for (const date of allDates) {
    const events = today.events.filter(
      (e) => e.date === date && !e.example && !e.remoteOnly,
    );
    // Reference blocks are visual samples; they never become real Week entries.
    const current = schedule[date] || [];
    const managed = new Set(
      (previous.today?.events || [])
        .filter((e) => e.date === date)
        .map((e) => e.id),
    );
    const preserved = current.filter((b) =>
      b.id
        ? !managed.has(b.id) && !events.some((e) => e.id === b.id)
        : !events.some((e) => e.time === b.time && e.title === b.text),
    );
    schedule[date] = [
      ...preserved,
      ...events.map((e) => ({
        id: e.id,
        time: e.time,
        text: e.title,
        duration: e.duration,
        color: e.color,
      })),
    ];
  }
  let workouts = previous.workouts.filter(
    (w) => !w.id.startsWith("today-session-"),
  );
  const groups: Record<string, string[]> = {
    Push: ["Chest", "Shoulders", "Triceps"],
    Pull: ["Back", "Lats", "Biceps"],
    Legs: ["Quads", "Hamstrings", "Glutes", "Calves"],
    "Full body": ["Chest", "Back", "Quads", "Shoulders"],
    Cardio: ["Quads", "Calves"],
    Mobility: [],
    Custom: [],
  };
  for (const [date, d] of Object.entries(today.days))
    if (d.training)
      workouts.push({
        id: "today-session-" + date,
        date,
        split: d.training.type,
        muscles: groups[d.training.type] || [],
        minutes: d.training.minutes,
        exercises: [],
        notes: d.training.notes,
      });
  workouts = workouts.sort((a, b) => b.date.localeCompare(a.date));
  return {
    ...previous,
    today,
    days,
    goals,
    schedule,
    workouts,
    habitLabels: today.habits.map((h) => h.title),
  };
}
