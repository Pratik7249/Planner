const database = "pratik-planner-backups";
export type StoredBackup = {
  id: string;
  name: string;
  createdAt: string;
  payload: unknown;
  bytes: number;
  kind: string;
};
function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(
        new Error(
          "Browser backup storage is unavailable. You can still download a backup.",
        ),
      );
      return;
    }
    const request = indexedDB.open(database, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("backups"))
        request.result.createObjectStore("backups", { keyPath: "id" });
    };
    request.onerror = () =>
      reject(
        new Error("Could not open backup storage. Download a backup instead."),
      );
    request.onblocked = () =>
      reject(
        new Error(
          "Backup storage is busy in another tab. Close that tab and retry.",
        ),
      );
    request.onsuccess = () => resolve(request.result);
  });
}
export async function storeBackup(
  payload: unknown,
  name: string,
  kind = "Full planner",
): Promise<StoredBackup> {
  const createdAt = new Date().toISOString(),
    id =
      globalThis.crypto?.randomUUID?.() ||
      createdAt + "-" + Math.random().toString(36).slice(2);
  const record = {
    id,
    name: name.trim() || "Planner backup",
    createdAt,
    payload: structuredClone(payload),
    bytes: new Blob([JSON.stringify(payload)]).size,
    kind,
  };
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("backups", "readwrite");
    tx.objectStore("backups").put(record);
    tx.oncomplete = () => {
      db.close();
      resolve(record);
    };
    tx.onerror = tx.onabort = () => {
      db.close();
      reject(
        new Error(
          "Backup could not be stored. Storage may be full. Download it instead.",
        ),
      );
    };
  });
}
export async function listBackups(): Promise<StoredBackup[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("backups", "readonly"),
      request = tx.objectStore("backups").getAll();
    request.onsuccess = () =>
      resolve(
        (request.result as StoredBackup[]).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt),
        ),
      );
    request.onerror = () => reject(new Error("Could not read saved backups."));
    tx.oncomplete = () => db.close();
  });
}
export async function removeBackup(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("backups", "readwrite");
    tx.objectStore("backups").delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = tx.onabort = () => {
      db.close();
      reject(new Error("Could not remove this stored backup."));
    };
  });
}
