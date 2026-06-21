"use client";
import { usePathname } from "next/navigation";
import { Database } from "lucide-react";
import { useAppSelector } from "../../store/hooks";

const TITLES: Record<string, string> = {
  "/datasets": "Repository Configuration Center",
  "/ai-insights": "AI Analytical Insights",
  "/settings": "Copilot System Settings",
};

const TAB_LABELS: Record<string, string> = {
  "/dashboard": "dashboard",
  "/datasets": "datasets",
  "/ai-insights": "insights",
  "/settings": "settings",
};

function useHeaderData() {
  const pathname = usePathname();
  const activeDataset = useAppSelector((state) => state.ui.activeDataset);
  const customDatasets = useAppSelector((state) => state.ui.customDatasets);
  const customName = customDatasets.find((d) => d.id === activeDataset)?.name;

  const title =
    pathname === "/dashboard"
      ? activeDataset === "saas"
        ? "SaaS Metric Engine"
        : activeDataset === "finance"
          ? "Personal Finance Hub"
          : activeDataset
            ? `${customName ?? "Custom Dataset"} Intelligence Panel`
            : "Analytics Dashboard"
      : (TITLES[pathname] ?? "");

  const tabLabel = TAB_LABELS[pathname] ?? "dashboard";

  const datasetLabel = !activeDataset
    ? "No Dataset Selected"
    : activeDataset === "saas"
      ? "SaaS-Dataset"
      : activeDataset === "finance"
        ? "Personal-Finance"
        : (customName ?? "Custom-Dataset");

  return { title, tabLabel, datasetLabel };
}

export function HeaderTitle() {
  const { title, tabLabel } = useHeaderData();
  return (
    <div>
      <h2 className="text-base font-bold text-slate-800 dark:text-neutral-50 tracking-tight">
        {title}
      </h2>
      <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-semibold uppercase tracking-wider">
        Active View • {tabLabel}
      </p>
    </div>
  );
}

export function DatasetBadge() {
  const { datasetLabel } = useHeaderData();
  return (
    <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100/80 dark:bg-neutral-800/80 rounded-xl text-xs font-semibold text-slate-600 dark:text-neutral-300">
      <Database size={13} className="text-indigo-500" />
      <span>{datasetLabel}</span>
    </div>
  );
}
