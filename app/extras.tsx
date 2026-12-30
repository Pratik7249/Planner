"use client";
import { useEffect, useState } from "react";
export type Holding = {
  id: string;
  name: string;
  invested: number;
  value: number;
};
const cash = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
export function Investments({
  holdings,
  change,
  year,
  checks,
  onCheck,
}: {
  year: number;
  checks: Record<string, boolean>;
  onCheck: (k: string) => void;
  holdings: Holding[];
  change: (h: Holding[]) => void;
}) {
  const [name, setName] = useState(""),
    [invested, setInvested] = useState(""),
    [value, setValue] = useState("");
  const total = holdings.reduce((a, h) => a + h.invested, 0),
    current = holdings.reduce((a, h) => a + h.value, 0);
  return (
    <section className="panel-surface investments">
      <div className="card-head">
        <h2>Investments</h2>
        <small>Manually tracked</small>
      </div>
      <div className="investment-totals">
        <div>
          <small>Invested</small>
          <strong>{cash(total)}</strong>
        </div>
        <div>
          <small>Current value</small>
          <strong>{cash(current)}</strong>
        </div>
        <div>
          <small>Change</small>
          <strong>{cash(current - total)}</strong>
        </div>
      </div>
      <div className="monthly-investing">
        <small>Monthly investing · {year}</small>
        <div>
          {[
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
          ].map((m, i) => {
            const k = `${year}-${i + 1}`;
            return (
              <label key={m}>
                <input
                  type="checkbox"
                  checked={!!checks[k]}
                  onChange={() => onCheck(k)}
                />
                {m}
              </label>
            );
          })}
        </div>
      </div>
      <div className="holdings-list">
        {holdings.map((h) => (
          <div key={h.id}>
            <input
              aria-label="Investment name"
              value={h.name}
              onChange={(e) =>
                change(
                  holdings.map((x) =>
                    x.id === h.id ? { ...x, name: e.target.value } : x,
                  ),
                )
              }
            />
            <label>
              Invested ₹
              <input
                type="number"
                min="0"
                value={h.invested}
                onChange={(e) =>
                  change(
                    holdings.map((x) =>
                      x.id === h.id
                        ? {
                            ...x,
                            invested: Math.max(0, Number(e.target.value)),
                          }
                        : x,
                    ),
                  )
                }
              />
            </label>
            <label>
              Current ₹
              <input
                type="number"
                min="0"
                value={h.value}
                onChange={(e) =>
                  change(
                    holdings.map((x) =>
                      x.id === h.id
                        ? { ...x, value: Math.max(0, Number(e.target.value)) }
                        : x,
                    ),
                  )
                }
              />
            </label>
            <button
              aria-label={"Delete investment " + h.name}
              onClick={() => change(holdings.filter((x) => x.id !== h.id))}
            >
              ×
            </button>
          </div>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const a = Number(invested),
            b = Number(value);
          if (
            !name.trim() ||
            !invested ||
            !value ||
            a < 0 ||
            b < 0 ||
            !Number.isFinite(a + b)
          )
            return;
          change([
            ...holdings,
            {
              id: Math.random().toString(36).slice(2),
              name: name.trim(),
              invested: a,
              value: b,
            },
          ]);
          setName("");
          setInvested("");
          setValue("");
        }}
      >
        <div className="input-row">
          <input
            aria-label="New investment"
            placeholder="Investment name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <input
            type="number"
            min="0"
            aria-label="Amount invested"
            required
            placeholder="Invested ₹"
            value={invested}
            onChange={(e) => setInvested(e.target.value)}
          />
          <input
            type="number"
            min="0"
            aria-label="Current investment value"
            required
            placeholder="Value ₹"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <button className="pill light">Add</button>
        </div>
      </form>
      <p className="muted">
        Update values yourself. No market feed is connected.
      </p>
    </section>
  );
}
export function FocusTimer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [duration, setDuration] = useState(25),
    [remaining, setRemaining] = useState(25 * 60),
    [end, setEnd] = useState<number | null>(null),
    [task, setTask] = useState(""),
    [finished, setFinished] = useState(false);
  useEffect(() => {
    if (end === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setRemaining(left);
      if (!left) {
        setEnd(null);
        setFinished(true);
      }
    };
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [end]);
  useEffect(() => {
    if (!open) return;
    const listener = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="focus-screen"
      role="dialog"
      aria-modal="true"
      aria-label="Focus timer"
    >
      <button className="pill focus-close" onClick={onClose}>
        Close
      </button>
      <p className="overline">One thing at a time</p>
      <input
        aria-label="Focus session task"
        placeholder="What are you working on?"
        value={task}
        onChange={(e) => setTask(e.target.value)}
      />
      <div
        className="timer-clock"
        role="timer"
        aria-label={`${Math.floor(remaining / 60)} minutes ${remaining % 60} seconds`}
      >
        {String(Math.floor(remaining / 60)).padStart(2, "0")}
        <span>:</span>
        {String(remaining % 60).padStart(2, "0")}
      </div>
      <p className="timer-message" role="status">
        {finished
          ? "Session complete. Take a break."
          : end
            ? "Stay with it."
            : "Ready when you are."}
      </p>
      <div className="inline">
        <button
          className="pill light"
          onClick={() => {
            if (end) setEnd(null);
            else {
              setFinished(false);
              setEnd(Date.now() + (remaining || duration * 60) * 1000);
            }
          }}
        >
          {end ? "Pause" : remaining === duration * 60 ? "Start" : "Resume"}
        </button>
        <button
          className="pill"
          onClick={() => {
            setEnd(null);
            setRemaining(duration * 60);
            setFinished(false);
          }}
        >
          Reset
        </button>
      </div>
      <label className="timer-duration">
        Minutes
        <input
          type="number"
          min="1"
          max="180"
          disabled={end !== null}
          value={duration}
          onChange={(e) => {
            const n = Math.max(1, Math.min(180, Number(e.target.value) || 1));
            setDuration(n);
            setRemaining(n * 60);
            setFinished(false);
          }}
        />
      </label>
      <small>
        Closing this view keeps a running session active while the planner stays
        open.
      </small>
    </div>
  );
}
export function Letter({
  text,
  date,
  change,
}: {
  text: string;
  date: string;
  change: (text: string, date: string) => void;
}) {
  return (
    <section className="panel-surface future-letter">
      <div className="card-head">
        <h2>A letter to your future self</h2>
        <label>
          Read on
          <input
            aria-label="Future letter date"
            type="date"
            value={date}
            onChange={(e) => change(text, e.target.value)}
          />
        </label>
      </div>
      <textarea
        aria-label="Future self letter"
        placeholder="What do you want your future self to remember?"
        value={text}
        onChange={(e) => change(e.target.value, date)}
      />
      <small>
        Private to this browser. Saved as you write. The read-on date is a
        reminder, not a lock.
      </small>
    </section>
  );
}
