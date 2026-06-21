"use client";
import React, { useState } from "react";
import { Sparkles, RefreshCw, Brain } from "lucide-react";
import { InsightItem } from "../../types";
import InsightCardView from "./InsightCardView";
import { useAppSelector } from "../../store/hooks";

export default function AIInsightsView() {
  const activeDataset = useAppSelector((state) => state.ui.activeDataset);
  const customDatasets = useAppSelector((state) => state.ui.customDatasets);
  const datasetName = customDatasets.find((d) => d.id === activeDataset)?.name;

  const [insights, setInsights] = useState<InsightItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleFetchInsights = async () => {
    if (!activeDataset) return;
    setIsLoading(true);
    // LLM call will go here — setInsights(result) once wired
    setIsLoading(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      {/* Header banner */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl relative overflow-hidden select-none min-h-[160px] flex flex-col justify-between">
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
        {insights.length === 0 ? (
          <EmptyInsightsState
            onFetch={handleFetchInsights}
            isLoading={isLoading}
            hasDataset={!!activeDataset}
          />
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-extrabold text-slate-400 dark:text-neutral-500 uppercase tracking-widest">
                Curated Recommendations
              </h4>
              <button
                onClick={handleFetchInsights}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-500 dark:text-neutral-400 hover:text-indigo-600 dark:hover:text-indigo-400 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={12} className={isLoading ? "animate-spin" : ""} />
                Refresh
              </button>
            </div>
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
}: {
  onFetch: () => void;
  isLoading: boolean;
  hasDataset: boolean;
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
