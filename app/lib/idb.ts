import { openDB } from "idb";
import type { CustomDataset } from "../store/uiSlice";

const DB_NAME = "insight_copilot";
const DB_VERSION = 1;
const STORE = "datasets";

function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(database) {
      if (!database.objectStoreNames.contains(STORE)) {
        database.createObjectStore(STORE, { keyPath: "id" });
      }
    },
  });
}

export async function loadDatasets(): Promise<CustomDataset[]> {
  try {
    return await (await getDB()).getAll(STORE);
  } catch {
    return [];
  }
}

export async function saveDatasets(datasets: CustomDataset[]): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction(STORE, "readwrite");
    const objectStore = tx.objectStore(STORE);
    objectStore.clear();
    for (const ds of datasets) {
      objectStore.put(ds);
    }
    await tx.done;
  } catch {
    // Fail silently — IndexedDB unavailable (e.g. private browsing, quota exceeded)
  }
}
