"use client";
import { useEffect, useRef } from "react";
import { Provider } from "react-redux";
import { store } from "../store";
import { setCustomDatasets } from "../store/uiSlice";
import { loadDatasets, saveDatasets } from "../lib/idb";

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const hydrated = useRef(false);

  useEffect(() => {
    // Hydrate Redux from IndexedDB, then subscribe to persist future changes.
    loadDatasets().then((datasets) => {
      if (datasets.length > 0) {
        store.dispatch(setCustomDatasets(datasets));
      }
      hydrated.current = true;
    });

    let prevDatasets = store.getState().ui.customDatasets;

    const unsubscribe = store.subscribe(() => {
      // Skip saves triggered by the hydration dispatch above.
      if (!hydrated.current) return;

      const next = store.getState().ui.customDatasets;
      if (next !== prevDatasets) {
        prevDatasets = next;
        saveDatasets(next);
      }
    });

    return unsubscribe;
  }, []);

  return <Provider store={store}>{children}</Provider>;
}
