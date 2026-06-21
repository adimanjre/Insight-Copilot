"use client";
import React, { useState, useEffect } from "react";
import { Sparkles, RefreshCw, Brain, AlertCircle, Clock } from "lucide-react";
import { InsightItem } from "../../types";
import InsightCardView from "./InsightCardView";
import { useAppSelector } from "../../store/hooks";
import { loadInsights, saveInsights } from "../../lib/idb";

const IMPACT_MAP: Record<
  "high" | "medium" | "low" | "positive",
  { impact: string; impactColor: string }
> = {
  high: {
    impact: "High Impact",
    impactColor: "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/20",
  },
  medium: {
    impact: "Medium Impact",
    impactColor:
      "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20",
  },
  low: {
    impact: "Low Impact",
    impactColor:
      "text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20",
  },
  positive: {
    impact: "Performance Gain",
    impactColor:
      "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20",
  },
};

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export default function AIInsightsView() {
  const activeDataset = useAppSelector((state) => state.ui.activeDataset);
  const customDatasets = useAppSelector((state) => state.ui.customDatasets);
  const activeEntry = customDatasets.find((d) => d.id === activeDataset);
  const datasetName = activeEntry?.name;
  const activeData = activeEntry?.data;

  const [insights, setInsights] = useState<InsightItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCacheLoading, setIsCacheLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedAt, setGeneratedAt] = useState<number | null>(null);

  // Load cached insights whenever the active dataset changes
  useEffect(() => {
    setInsights([]);
    setGeneratedAt(null);
    setError(null);

    if (!activeDataset) return;

    setIsCacheLoading(true);
    loadInsights(activeDataset).then((record) => {
      if (record) {
        setInsights(record.items);
        setGeneratedAt(record.generatedAt);
      }
      setIsCacheLoading(false);
    });
  }, [activeDataset]);

  const handleFetchInsights = async () => {
    if (!activeDataset || !activeData) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datasetName: datasetName ?? activeDataset,
          recordCount: activeData.transactions.length,
          headers: activeData.rawHeaders ?? [],
          columnTypes: activeData.columnTypes ?? [],
          kpiCards: activeData.kpiCards,
          categoryData: activeData.categoryData,
          mainTrendData: activeData.mainTrendData,
          sampleRows: activeData.rawRows?.slice(0, 5) ?? [],
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error ?? "Failed to generate insights");
      }

      const mapped: InsightItem[] = json.insights.map(
        (r: {
          title: string;
          description: string;
          impactLevel: keyof typeof IMPACT_MAP;
          query: string;
        }) => ({
          title: r.title,
          description: r.description,
          impact: IMPACT_MAP[r.impactLevel].impact,
          impactColor: IMPACT_MAP[r.impactLevel].impactColor,
          query: r.query,
        }),
      );

      const now = Date.now();
      setInsights(mapped);
      setGeneratedAt(now);

      // Persist to IndexedDB so refreshes don't cost an LLM call
      await saveInsights(activeDataset, mapped);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      {/* Header banner */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl relative overflow-hidden select-none min-h-40 flex flex-col justify-between">
        <div className="absolute right-0 bottom-0 opacity-15 translate-x-12 translate-y-12">
          <Sparkles size={200} className="text-indigo-400" />
        </div>
        <div className="space-y-2">
          <span className="px-2.5 py-0.5 bg-indigo-950/60 text-indigo-400 text-[10px] font-extrabold tracking-widest rounded-lg uppercase border border-indigo-900/40">
            Insight AI Radar
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Smart Insights Report
          </h3>
          <p className="text-xs text-slate-400 max-w-lg leading-relaxed font-semibold">
            Real-time anomalous metric deviations and proactive savings
            strategies extracted instantly from your{" "}
            <span className="text-indigo-300 font-bold">
              {datasetName ?? "active"}
            </span>{" "}
            dataset.
          </p>
        </div>
      </div>

      {/* Content area */}
      <div className="space-y-3">
        {isCacheLoading ? (
          <div className="py-16 flex items-center justify-center text-slate-400 dark:text-neutral-500 text-xs gap-2">
            <RefreshCw size={14} className="animate-spin" />
            Loading saved insights…
          </div>
        ) : insights.length === 0 ? (
          <EmptyInsightsState
            onFetch={handleFetchInsights}
            isLoading={isLoading}
            hasDataset={!!activeDataset}
            error={error}
          />
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h4 className="text-xs font-extrabold text-slate-400 dark:text-neutral-500 uppercase tracking-widest">
                  Curated Recommendations
                </h4>
                {generatedAt && (
                  <span className="flex items-center gap-1 text-[10px] font-semibold text-slate-400 dark:text-neutral-500">
                    <Clock size={10} />
                    {relativeTime(generatedAt)}
                  </span>
                )}
              </div>
              <button
                onClick={handleFetchInsights}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-500 dark:text-neutral-400 hover:text-indigo-600 dark:hover:text-indigo-400 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  size={12}
                  className={isLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-600 dark:text-rose-400">
                <AlertCircle size={14} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <InsightCardView insights={insights} />
          </>
        )}
      </div>
    </div>
  );
}

function EmptyInsightsState({
  onFetch,
  isLoading,
  hasDataset,
  error,
}: {
  onFetch: () => void;
  isLoading: boolean;
  hasDataset: boolean;
  error: string | null;
}) {
  return (
    <div className="py-16 px-6 text-center space-y-6 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-3xl shadow-xs">
      <div className="mx-auto w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
        <Brain size={26} />
      </div>

      <div className="space-y-2">
        <h3 className="text-lg font-bold text-slate-800 dark:text-neutral-50 tracking-tight">
          No Insights Generated Yet
        </h3>
        <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-sm mx-auto leading-relaxed">
          {hasDataset
            ? "Click below to analyse your active dataset and surface key trends, anomalies, and actionable recommendations."
            : "Select or upload a dataset first, then generate AI-powered insights from it."}
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 mx-auto max-w-sm p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-600 dark:text-rose-400 text-left">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <button
        onClick={onFetch}
        disabled={isLoading || !hasDataset}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 dark:disabled:bg-neutral-800 disabled:text-slate-400 dark:disabled:text-neutral-500 text-white rounded-xl text-xs font-black transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
      >
        <Sparkles size={14} className={isLoading ? "animate-pulse" : ""} />
        {isLoading ? "Generating Insights…" : "Generate Insights"}
      </button>
    </div>
  );
}
