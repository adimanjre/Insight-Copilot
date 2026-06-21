"use client";
import React, { useState } from "react";
import {
  LayoutDashboard,
  Sparkles,
  Settings,
  Database,
  Sun,
  Moon,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { DatasetType, DashboardData } from "../../types";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { toggleDarkMode } from "../../store/uiSlice";

interface SidebarProps {
  activeDataset: DatasetType | null;
  setDataset: (ds: DatasetType) => void;
  customDatasets?: { id: string; name: string; data: DashboardData }[];
  activeTab: "dashboard" | "datasets" | "insights" | "settings";
  setActiveTab: (
    tab: "dashboard" | "datasets" | "insights" | "settings",
  ) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  isCollapsed: boolean;
  setIsCollapsed: (val: boolean) => void;
}

export default function Sidebar() {
  const allDatasetIds = ["saas", "finance"];
  const [activeDataset, setDataset] = useState<DatasetType | null>(null);
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "datasets" | "insights" | "settings"
  >("dashboard");
  const dispatch = useAppDispatch();
  const darkMode = useAppSelector((state) => state.ui.darkMode);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [customDatasets, setCustomDatasets] = useState<
    { id: string; name: string; data: DashboardData }[]
  >(() => {
    try {
      const saved = localStorage.getItem("insight_custom_datasets");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<boolean>(false);

  const switchDataset = () => {
    const currentIndex = activeDataset
      ? allDatasetIds.indexOf(activeDataset)
      : -1;
    const nextIndex = (currentIndex + 1) % allDatasetIds.length;
    setDataset(allDatasetIds[nextIndex] as DatasetType);
  };

  return (
    <aside
      className={`h-screen bg-white dark:bg-neutral-900 border-r border-slate-200 dark:border-neutral-800 flex flex-col justify-between transition-all duration-300 select-none z-50
        fixed inset-y-0 left-0 md:relative md:inset-auto shadow-lg md:shadow-none
        ${isSidebarCollapsed ? "-translate-x-full md:translate-x-0 md:w-16" : "translate-x-0 w-60"}
      `}
    >
      <div>
        {/* Logo Header */}
        <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-neutral-800">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="h-8 w-8 rounded-lg bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center shrink-0 shadow-sm shadow-indigo-500/20">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            {!isSidebarCollapsed && (
              <span className="font-bold text-lg text-slate-800 dark:text-neutral-50 tracking-tight shrink-0">
                Insight
              </span>
            )}
          </div>

          {!isSidebarCollapsed && (
            <button
              onClick={() => setIsSidebarCollapsed(true)}
              className="p-1 rounded-md text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-600 dark:hover:text-neutral-300 block"
            >
              <ChevronLeft size={16} />
            </button>
          )}
          {isSidebarCollapsed && (
            <button
              onClick={() => setIsSidebarCollapsed(false)}
              className="mx-auto p-1 rounded-md text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-neutral-600 dark:hover:text-neutral-300 block"
            >
              <ChevronRight size={16} />
            </button>
          )}
        </div>

        {/* Dataset Switcher Toggle */}
        <div className="p-3">
          {isSidebarCollapsed ? (
            <button
              onClick={switchDataset}
              title="Click to cycle active repository"
              className="w-10 h-10 mx-auto flex items-center justify-center rounded-lg bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors"
            >
              <Database size={18} />
            </button>
          ) : (
            <div className="bg-slate-100 dark:bg-neutral-800/80 p-1.5 rounded-lg flex items-center gap-1.5 border border-slate-200/50 dark:border-neutral-700/50">
              <Database
                size={13}
                className="text-indigo-600 dark:text-indigo-400 shrink-0 ml-1"
              />
              <select
                value={activeDataset || ""}
                onChange={(e) => setDataset(e.target.value as DatasetType)}
                className="w-full bg-transparent focus:outline-hidden text-xs font-bold text-slate-700 dark:text-neutral-200 cursor-pointer py-1"
              >
                {!activeDataset && (
                  <option value="" disabled>
                    -- Select Dataset --
                  </option>
                )}
                <optgroup
                  label="Standard Catalogs"
                  className="dark:bg-neutral-900"
                >
                  <option value="saas">SaaS Metrics</option>
                  <option value="finance">Personal Finance</option>
                </optgroup>
                {customDatasets.length > 0 && (
                  <optgroup
                    label="Custom Repos"
                    className="dark:bg-neutral-900"
                  >
                    {customDatasets.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
          )}
        </div>

        {/* Nav list */}
        <nav className="px-3 py-2 space-y-1">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "dashboard"
                ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-750 dark:text-indigo-400 font-semibold shadow-xs"
                : "text-slate-600 dark:text-neutral-400 hover:bg-slate-50 dark:hover:bg-neutral-800 hover:text-slate-900 dark:hover:text-neutral-100"
            }`}
          >
            <LayoutDashboard size={18} className="shrink-0" />
            {!isSidebarCollapsed && <span>Dashboard</span>}
          </button>

          <button
            onClick={() => setActiveTab("datasets")}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "datasets"
                ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-750 dark:text-indigo-400 font-semibold shadow-xs"
                : "text-slate-600 dark:text-neutral-400 hover:bg-slate-50 dark:hover:bg-neutral-800 hover:text-slate-900 dark:hover:text-neutral-100"
            }`}
          >
            <Database size={18} className="shrink-0" />
            {!isSidebarCollapsed && <span>Datasets</span>}
          </button>

          <button
            onClick={() => setActiveTab("insights")}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "insights"
                ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-750 dark:text-indigo-400 font-semibold shadow-xs"
                : "text-slate-600 dark:text-neutral-400 hover:bg-slate-50 dark:hover:bg-neutral-800 hover:text-slate-900 dark:hover:text-neutral-100"
            }`}
          >
            <Sparkles size={18} className="shrink-0" />
            {!isSidebarCollapsed && <span>AI Insights</span>}
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === "settings"
                ? "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-750 dark:text-indigo-400 font-semibold shadow-xs"
                : "text-slate-600 dark:text-neutral-400 hover:bg-slate-50 dark:hover:bg-neutral-800 hover:text-slate-900 dark:hover:text-neutral-100"
            }`}
          >
            <Settings size={18} className="shrink-0" />
            {!isSidebarCollapsed && <span>Settings</span>}
          </button>
        </nav>
      </div>

      {/* Sidebar bottom */}
      <div className="p-3 border-t border-neutral-100 dark:border-neutral-800 flex flex-col gap-2">
        {/* Active Plan Card */}
        {!isSidebarCollapsed && (
          <div className="bg-indigo-900 text-white p-3.5 rounded-xl">
            <p className="text-[10px] font-semibold tracking-wider text-indigo-300 uppercase mb-0.5">
              ACTIVE PROJECT
            </p>
            <p className="text-xs font-bold text-neutral-100 truncate">
              SaaS Analytics Copilot
            </p>
            <div className="w-full bg-indigo-950 h-1 rounded-full mt-2 overflow-hidden">
              <div className="bg-indigo-400 w-4/5 h-full rounded-full"></div>
            </div>
          </div>
        )}

        {/* Theme switcher */}
        <button
          onClick={() => dispatch(toggleDarkMode())}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-slate-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:text-slate-800 dark:hover:text-white`}
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {darkMode ? (
            <>
              <Sun size={16} className="text-amber-500 shrink-0" />
              {!isSidebarCollapsed && (
                <span className="truncate">Light Mode</span>
              )}
            </>
          ) : (
            <>
              <Moon size={16} className="text-indigo-400 shrink-0" />
              {!isSidebarCollapsed && (
                <span className="truncate">Dark Mode</span>
              )}
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
