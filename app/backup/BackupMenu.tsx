"use client";
import { useEffect, useRef, useState } from "react";
import {
  createBackup,
  downloadBackup,
  parseBackup,
  type ParsedBackup,
} from "./model";
import {
  listBackups,
  storeBackup,
  removeBackup,
  type StoredBackup,
} from "./storage";
export default function BackupMenu({
  state,
  onRestore,
  onClose,
}: {
  state: unknown;
  onRestore: (backup: ParsedBackup) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    file = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("Planner backup"),
    [saved, setSaved] = useState<StoredBackup[]>([]),
    [pending, setPending] = useState<{
      parsed: ParsedBackup;
      payload: unknown;
      name: string;
    } | null>(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  const refresh = async () => setSaved(await listBackups());
  useEffect(() => {
    const el = dialog.current;
    el?.showModal();
    refresh().catch((e) => setMessage(e.message));
    return () => el?.close();
  }, []);
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (e) {
      setMessage(
        e instanceof Error ? e.message : "Could not complete this action.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function loadFile(selected: File) {
    await run(async () => {
      if (selected.size > 20 * 1024 * 1024)
        throw new Error("Choose a JSON backup smaller than 20 MB.");
      let payload: unknown;
      try {
        payload = JSON.parse(await selected.text());
      } catch {
        throw new Error("This file is not valid JSON. Nothing was changed.");
      }
      setPending({
        parsed: parseBackup(payload),
        payload,
        name: selected.name,
      });
      setMessage("File checked. Choose Restore or Store below.");
    });
  }
  return (
    <dialog
      ref={dialog}
      className="backup-dialog"
      aria-labelledby="backup-title"
      onCancel={(e) => {
        if (busy) e.preventDefault();
        else onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="backup-heading">
        <h2 id="backup-title">Your backups</h2>
        <button aria-label="Close backups" disabled={busy} onClick={onClose}>
          ×
        </button>
      </div>
      <p>Save your planner here or keep a JSON copy on your device.</p>
      <div className="backup-actions">
        <button
          disabled={busy}
          onClick={() => {
            downloadBackup(createBackup(state));
            setMessage("Backup download started.");
          }}
        >
          Download backup
        </button>
        <button disabled={busy} onClick={() => file.current?.click()}>
          Load backup file
        </button>
      </div>
      <input
        ref={file}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          const selected = e.target.files?.[0];
          if (selected) void loadFile(selected);
          e.target.value = "";
        }}
      />
      <div className="backup-save">
        <input
          aria-label="Backup name"
          value={name}
          maxLength={100}
          onChange={(e) => setName(e.target.value)}
          placeholder="Name this backup"
        />
        <button
          disabled={busy}
          onClick={() =>
            void run(async () => {
              await storeBackup(createBackup(state), name);
              await refresh();
              setMessage("Backup saved in this browser.");
            })
          }
        >
          Save in browser
        </button>
      </div>
      {pending && (
        <section className="backup-confirm">
          <strong>{pending.name}</strong>
          <p>
            {pending.parsed.label}.{" "}
            {pending.parsed.kind === "full"
              ? "Restoring replaces the current planner."
              : "Restoring merges these records into your planner."}{" "}
            A copy of your current planner is saved before restoring.
          </p>
          <div className="backup-actions">
            <button
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await storeBackup(
                    createBackup(state),
                    "Before restore · " + new Date().toLocaleString(),
                  );
                  onRestore(pending.parsed);
                })
              }
            >
              Restore backup
            </button>
            <button
              disabled={busy}
              onClick={() =>
                void run(async () => {
                  await storeBackup(
                    pending.payload,
                    pending.name,
                    pending.parsed.label,
                  );
                  await refresh();
                  setPending(null);
                  setMessage(
                    "Imported backup stored. Your planner was not changed.",
                  );
                })
              }
            >
              Store without restoring
            </button>
            <button disabled={busy} onClick={() => setPending(null)}>
              Cancel
            </button>
          </div>
        </section>
      )}
      <p role="status" aria-live="polite" className="backup-status">
        {busy ? "Working…" : message}
      </p>
      <h3>
        Stored in this browser <span>{saved.length}</span>
      </h3>
      <div className="backup-list">
        {saved.length === 0 ? (
          <p>No stored backups yet.</p>
        ) : (
          saved.map((item) => (
            <article key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <small>
                  {new Date(item.createdAt).toLocaleString()} ·{" "}
                  {Math.max(1, Math.round(item.bytes / 1024))} KB · {item.kind}
                </small>
              </div>
              <div className="backup-row-actions">
                <button
                  disabled={busy}
                  onClick={() => {
                    try {
                      setPending({
                        parsed: parseBackup(item.payload),
                        payload: item.payload,
                        name: item.name,
                      });
                      setMessage("Review the restore above.");
                    } catch (e) {
                      setMessage((e as Error).message);
                    }
                  }}
                >
                  Load
                </button>
                <button
                  disabled={busy}
                  onClick={() => downloadBackup(item.payload)}
                >
                  Download
                </button>
                <button
                  disabled={busy}
                  onClick={() => {
                    if (
                      window.confirm(
                        "Delete stored backup “" + item.name + "”?",
                      )
                    )
                      void run(async () => {
                        await removeBackup(item.id);
                        await refresh();
                        setMessage("Stored backup removed.");
                      });
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>
      <p className="backup-footnote">
        Browser saves stay on this device and site. Clearing site data removes
        them. Download a copy for safekeeping.
      </p>
    </dialog>
  );
}
