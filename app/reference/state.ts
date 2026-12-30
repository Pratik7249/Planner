import type { ReferenceSnapshot } from "./ReferenceView";
import type { HostPlannerState } from "../today/state";
export function mergeReferenceState<T extends HostPlannerState>(
  previous: T,
  snapshot: ReferenceSnapshot,
): T & { reference: ReferenceSnapshot } {
  const records = snapshot.records as Record<string, any>,
    days = { ...previous.days },
    schedule = { ...previous.schedule };
  let today = previous.today ? structuredClone(previous.today) : undefined;
  for (const [id, record] of Object.entries(records)) {
    if (id.startsWith("week-") && Array.isArray(record?.b)) {
      const start = id.slice(5);
      const dateAt = (n: number) => {
        const d = new Date(start + "T12:00:00");
        d.setDate(d.getDate() + n);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      };
      for (let i = 0; i < 7; i++)
        schedule[dateAt(i)] = record.b
          .filter((b: any) => b.d === i)
          .map((b: any) => ({
            id: String(b.id),
            time:
              String(Math.floor(b.s / 60)).padStart(2, "0") +
              ":" +
              String(b.s % 60).padStart(2, "0"),
            text: String(b.t),
            duration: Number(b.l) || 60,
            color: b.k === 4 ? "white" : "lime",
          }));
    }
    if (id.startsWith("day-") && record && typeof record === "object") {
      const date = id.slice(4),
        prior = days[date];
      if (!prior) continue;
      const habitIds =
        today?.habits.map((h) => h.id) ||
        previous.habitLabels.map((_, i) => "h" + i);
      days[date] = {
        ...prior,
        habits: habitIds.map((h) => !!record.h?.[h]),
        water: Number(record.water) || 0,
        note: record.note || prior.note,
      };
      if (today?.days[date]) {
        today.days[date].water = Number(record.water) || 0;
        today.days[date].sleep = Number(record.sleep) || 0;
        today.days[date].reading = Number(record.pages) || 0;
        today.days[date].reflection = record.note || prior.note;
        today.days[date].checks = Object.fromEntries(
          habitIds.map((h) => [h, !!record.h?.[h]]),
        );
      }
    }
  }
  const jars = Array.isArray(records.money?.p) ? records.money.p : null;
  return {
    ...previous,
    reference: snapshot,
    days,
    schedule,
    ...(today ? { today } : {}),
    ...(jars
      ? {
          savings: jars.reduce(
            (a: number, p: any) => a + (Number(p.s) || 0),
            0,
          ),
          savingsTarget: jars.reduce(
            (a: number, p: any) => a + (Number(p.g) || 0),
            0,
          ),
        }
      : {}),
  };
}
