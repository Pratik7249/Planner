"use client";
import { useState, type ReactNode } from "react";
import BackupMenu from "../backup/BackupMenu";
import type { ParsedBackup } from "../backup/model";
import TodayView from "../today/TodayView";
import ReferenceView, { type ReferenceSnapshot } from "./ReferenceView";
import type { HostPlannerState, TodaySnapshot } from "../today/state";
type Props = {
  tab: string;
  date: string | undefined;
  state: HostPlannerState & Record<string, unknown>;
  ready: boolean;
  legacy: ReactNode;
  onTab: (t: string, d?: string) => void;
  onToday: (s: TodaySnapshot) => void;
  onReference: (s: ReferenceSnapshot) => void;
  onExport: () => void;
  onRestore: (backup: ParsedBackup) => void;
};
export default function UnifiedPlanner(p: Props) {
  const [backups, setBackups] = useState(false);
  const [effect, setEffect] = useState<{ name: string; sequence: number }>();
  const [control, setControl] = useState<"sky" | "sounds" | "focus" | null>(
    null,
  );
  const active =
    p.tab === "Calendar"
      ? "week"
      : p.tab === "Year"
        ? "year"
        : p.tab === "Savings"
          ? "money"
          : null;
  const nav = [
    ["Today", "Today"],
    ["Week", "Calendar"],
    ["Year", "Year"],
    ["Vision", "Goals"],
    ["Money", "Savings"],
  ];
  return (
    <div className="unified-planner">
      <header className="unified-header">
        <button
          className="unified-brand"
          onClick={() => {
            setControl(null);
            p.onTab("Today");
          }}
        >
          Pratik’s 2027
        </button>
        <nav aria-label="Main navigation">
          {nav.map(([label, target]) => (
            <button
              key={label}
              className={
                p.tab === target ||
                (label === "Vision" && p.tab === "India trips")
                  ? "active"
                  : ""
              }
              aria-current={p.tab === target ? "page" : undefined}
              onClick={() => {
                setControl(null);
                p.onTab(target);
              }}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="unified-tools">
          <button
            title="Backups"
            aria-label="Backups"
            disabled={!p.ready}
            onClick={() => {
              setControl(null);
              setBackups(true);
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M4 8h16v13H4zM3 3h18v5H3zM9 12h6" />
            </svg>
            <span>Backup</span>
          </button>
          <button
            onClick={() => setControl("sky")}
            title="Pick your sky"
            aria-label="Pick your sky"
          >
            ◒<span>Sky</span>
          </button>
          <button
            onClick={() => setControl("sounds")}
            title="Sounds and music"
            aria-label="Sounds and music"
          >
            ♫<span>Sounds</span>
          </button>
          <button className="unified-focus" onClick={() => setControl("focus")}>
            Focus
          </button>
        </div>
      </header>
      {backups && (
        <BackupMenu
          state={p.state}
          onRestore={p.onRestore}
          onClose={() => setBackups(false)}
        />
      )}
      <section className="unified-content">
        {p.tab === "Today" && (
          <TodayView
            state={p.state}
            ready={p.ready}
            onChange={p.onToday}
            selectedDate={p.date}
            onNavigate={p.onTab}
            onExport={p.onExport}
            onEffect={(name) => setEffect({ name, sequence: Date.now() })}
          />
        )}{" "}
        {!active && p.tab !== "Today" && (
          <div className="unified-legacy">{p.legacy}</div>
        )}
        <ReferenceView
          effect={effect}
          ready={p.ready}
          active={active}
          control={control}
          state={p.state}
          onChange={p.onReference}
          onClose={() => setControl(null)}
          onDate={(d) => {
            setControl(null);
            p.onTab("Today", d);
          }}
        />
      </section>
    </div>
  );
}
