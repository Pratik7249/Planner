"use client";
import { useEffect, useRef } from "react";
export type ReferenceSnapshot = {
  records: Record<string, unknown>;
  sky: { id: string; name: string; colors: string[] };
  sound: string;
};
type Props = {
  effect?: { name: string; sequence: number };
  active: "week" | "year" | "money" | null;
  control: "sky" | "sounds" | "focus" | null;
  state: Record<string, unknown>;
  ready: boolean;
  onChange: (s: ReferenceSnapshot) => void;
  onClose: () => void;
  onDate: (d: string) => void;
};
export default function ReferenceView(props: Props) {
  const frame = useRef<HTMLIFrameElement>(null),
    latest = useRef(props);
  latest.current = props;
  const send = (message: Record<string, unknown>) =>
    frame.current?.contentWindow?.postMessage(
      { channel: "pratik-original-v1", ...message },
      window.location.origin,
    );
  function init() {
    send({
      type: "init",
      state: latest.current.state,
      view: latest.current.active || "week",
      visible: !!latest.current.active,
      control: latest.current.control,
    });
  }
  useEffect(() => {
    const receive = (e: MessageEvent) => {
      if (
        e.origin !== location.origin ||
        e.source !== frame.current?.contentWindow ||
        e.data?.channel !== "pratik-original-v1"
      )
        return;
      if (e.data.type === "ready") init();
      if (
        e.data.type === "change" &&
        e.data.value &&
        typeof e.data.value.records === "object" &&
        e.data.value.sky &&
        Array.isArray(e.data.value.sky.colors)
      )
        latest.current.onChange(e.data.value);
      if (e.data.type === "closed") latest.current.onClose();
      if (e.data.type === "date" && /^\d{4}-\d{2}-\d{2}$/.test(e.data.date))
        latest.current.onDate(e.data.date);
    };
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);
  useEffect(() => {
    if (props.ready) init();
  }, [props.active, props.control, props.ready]);
  useEffect(() => {
    if (props.effect) send({ type: "effect", name: props.effect.name });
  }, [props.effect]);
  if (!props.ready) return null;
  const shown = !!props.active || !!props.control;
  return (
    <iframe
      ref={frame}
      onLoad={init}
      src="/reference/index.html#week"
      title="Original Focus 2027 sections and sky/sound controls"
      className={
        "reference-document " + (props.control ? "reference-controls" : "")
      }
      style={{
        display: shown ? "block" : "none",
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        border: 0,
        zIndex: props.control ? 30 : 2,
      }}
    />
  );
}
