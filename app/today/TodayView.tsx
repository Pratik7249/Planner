"use client";
import { useEffect, useRef } from "react";
import {
  isTodaySnapshot,
  type HostPlannerState,
  type TodaySnapshot,
} from "./state";
type Props = {
  state: HostPlannerState;
  ready: boolean;
  onExport: () => void;
  onEffect?: (name: string) => void;
  onChange: (value: TodaySnapshot) => void;
  selectedDate?: string;
  onNavigate: (tab: string, date?: string) => void;
};
/** Isolates the reviewed typography and styles from the unchanged planner screens. */
export default function TodayView({
  state,
  ready,
  onChange,
  onNavigate,
  onExport,
  onEffect,
  selectedDate,
}: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const current = useRef({
    state,
    onChange,
    onNavigate,
    onExport,
    onEffect,
    selectedDate,
  });
  current.current = {
    state,
    onChange,
    onNavigate,
    onExport,
    onEffect,
    selectedDate,
  };
  function initialize() {
    const { state } = current.current;
    frame.current?.contentWindow?.postMessage(
      {
        channel: "pratik-today-v1",
        type: "init",
        today: state.today || null,
        goals: state.goals,
        days: state.days,
        schedule: state.schedule,
        workouts: state.workouts,
        habitLabels: state.habitLabels,
        selectedDate: current.current.selectedDate,
        sky: state.reference?.sky,
      },
      window.location.origin,
    );
  }
  useEffect(() => {
    if (!ready) return;
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== frame.current?.contentWindow ||
        !event.data ||
        event.data.channel !== "pratik-today-v1"
      )
        return;
      if (event.data.type === "ready") initialize();
      else if (
        event.data.type === "snapshot" &&
        isTodaySnapshot(event.data.value)
      )
        current.current.onChange(event.data.value);
      else if (
        event.data.type === "effect" &&
        ["tap", "water", "done", "undo"].includes(event.data.name)
      )
        current.current.onEffect?.(event.data.name);
      else if (event.data.type === "export") current.current.onExport();
      else if (event.data.type === "navigate") {
        const routes: Record<string, string> = {
          Today: "Today",
          Week: "Calendar",
          Year: "Year",
          Vision: "Goals",
          Money: "Savings",
        };
        const target = routes[event.data.tab];
        if (target)
          current.current.onNavigate(
            target,
            typeof event.data.date === "string" &&
              /^\d{4}-\d{2}-\d{2}$/.test(event.data.date)
              ? event.data.date
              : undefined,
          );
      }
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [ready]);
  useEffect(() => {
    frame.current?.contentWindow?.postMessage(
      {
        channel: "pratik-today-v1",
        type: "appearance",
        sky: state.reference?.sky,
      },
      window.location.origin,
    );
  }, [state.reference?.sky]);
  if (!ready)
    return (
      <div
        style={{
          minHeight: "100dvh",
          background: "#0b0c0d",
          color: "#a6aaad",
          padding: 24,
        }}
      >
        Loading your planner…
      </div>
    );
  return (
    <iframe
      ref={frame}
      onLoad={initialize}
      src="/today/index.html"
      title="Pratik’s 2027 — Today planner"
      style={{
        display: "block",
        width: "100%",
        height: "100dvh",
        border: 0,
        background: "#0b0c0d",
      }}
    />
  );
}
