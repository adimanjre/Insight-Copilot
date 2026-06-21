import { openDB } from "idb";
import type { CustomDataset } from "../store/uiSlice";
import type { InsightItem, ChatSession } from "../types";

const DB_NAME = "insight_copilot";
const DB_VERSION = 3;
const DATASETS_STORE = "datasets";
const INSIGHTS_STORE = "insights";
const CHAT_STORE = "chat_sessions";

export interface InsightRecord {
  datasetId: string;
  items: InsightItem[];
  generatedAt: number;
}

function getDB() {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(database, oldVersion) {
      if (oldVersion < 1) {
        database.createObjectStore(DATASETS_STORE, { keyPath: "id" });
      }
      if (oldVersion < 2) {
        database.createObjectStore(INSIGHTS_STORE, { keyPath: "datasetId" });
      }
      if (oldVersion < 3) {
        const store = database.createObjectStore(CHAT_STORE, { keyPath: "id" });
        store.createIndex("by_dataset", "datasetId");
      }
    },
  });
}

// ── Datasets ───────────────────────────────────────────────────────────────────

export async function loadDatasets(): Promise<CustomDataset[]> {
  try {
    return await (await getDB()).getAll(DATASETS_STORE);
  } catch {
    return [];
  }
}

export async function saveDatasets(datasets: CustomDataset[]): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction(DATASETS_STORE, "readwrite");
    const store = tx.objectStore(DATASETS_STORE);
    store.clear();
    for (const ds of datasets) {
      store.put(ds);
    }
    await tx.done;
  } catch {
    // Fail silently — IndexedDB unavailable (e.g. private browsing, quota exceeded)
  }
}

// ── Insights ───────────────────────────────────────────────────────────────────

export async function loadInsights(datasetId: string): Promise<InsightRecord | null> {
  try {
    return (await (await getDB()).get(INSIGHTS_STORE, datasetId)) ?? null;
  } catch {
    return null;
  }
}

export async function saveInsights(
  datasetId: string,
  items: InsightItem[],
): Promise<void> {
  try {
    const record: InsightRecord = { datasetId, items, generatedAt: Date.now() };
    await (await getDB()).put(INSIGHTS_STORE, record);
  } catch {
    // Fail silently
  }
}

export async function deleteInsights(datasetId: string): Promise<void> {
  try {
    await (await getDB()).delete(INSIGHTS_STORE, datasetId);
  } catch {
    // Fail silently
  }
}

// ── Chat Sessions ──────────────────────────────────────────────────────────────

export async function loadChatSessions(datasetId: string): Promise<ChatSession[]> {
  try {
    return await (await getDB()).getAllFromIndex(CHAT_STORE, "by_dataset", datasetId);
  } catch {
    return [];
  }
}

export async function saveChatSession(session: ChatSession): Promise<void> {
  try {
    await (await getDB()).put(CHAT_STORE, session);
  } catch {
    // Fail silently
  }
}

export async function deleteChatSession(sessionId: string): Promise<void> {
  try {
    await (await getDB()).delete(CHAT_STORE, sessionId);
  } catch {
    // Fail silently
  }
}
