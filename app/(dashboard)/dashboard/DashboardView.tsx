"use client";
import React, { useState } from "react";
import Papa from "papaparse";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { addCustomDataset, setActiveDataset } from "../../store/uiSlice";
import { SAAS_METRICS_DATA, FINANCE_DATA } from "../../data/datasets";
import { DashboardData, TransactionRecord } from "../../types";
import KPICards from "../../components/ui/KPICards";
import DashboardCharts from "../../components/ui/DashboardCharts";
import TransactionsTable from "../../components/ui/TransactionsTable";
import { AlertCircle, Database, TrendingUp, Upload, Wallet } from "lucide-react";

// Robust date pattern — avoids locale-dependent Date.parse()
const DATE_REGEX =
  /^\d{4}-\d{2}-\d{2}$|^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}$|^[A-Za-z]{3,9} \d{1,2},? \d{4}$/;

// ID-like column names that look numeric but are actually categories
const ID_HEADER_PATTERN = /\b(id|code|ref|no|num|index|#)\b/i;

function inferColumnTypes(
  headers: string[],
  rows: string[][],
): ("number" | "date" | "text/category")[] {
  return headers.map((header, colIdx) => {
    // Force ID-like columns to text regardless of values
    if (ID_HEADER_PATTERN.test(header)) return "text/category";

    let numCount = 0;
    let dateCount = 0;
    let validRows = 0;
    const sampleRows = rows.slice(0, 20);

    sampleRows.forEach((row) => {
      const cell = (row[colIdx] ?? "").trim();
      if (!cell) return;
      validRows++;

      const cleaned = cell.replace(/[$,% ]/g, "");
      const parsedNum = parseFloat(cleaned);
      const isNum = !isNaN(parsedNum) && cleaned.length > 0 && !/[a-zA-Z]/.test(cleaned);
      const isDate = !isNum && DATE_REGEX.test(cell);

      if (isNum) numCount++;
      else if (isDate) dateCount++;
    });

    if (validRows === 0) return "text/category";
    if (numCount / validRows >= 0.5) return "number";
    if (dateCount / validRows >= 0.5) return "date";
    return "text/category";
  });
}

function autoMapColumns(
  headers: string[],
  types: ("number" | "date" | "text/category")[],
) {
  const lower = headers.map((h) => h.toLowerCase());

  const find = (keywords: string[], fallbackType?: string) => {
    const byName = lower.findIndex((h) => keywords.some((k) => h.includes(k)));
    if (byName >= 0) return byName;
    if (fallbackType) return types.findIndex((t) => t === fallbackType);
    return -1;
  };

  const nameCol = find(["name", "title", "desc", "merchant", "customer", "item"], "text/category");
  const textCols = types.map((t, i) => (t === "text/category" ? i : -1)).filter((i) => i >= 0);
  const categoryCol = find(["category", "plan", "dept", "group", "tag", "type"], "text/category");
  const amountCol = find(["amount", "value", "price", "cost", "revenue", "sum", "total"], "number");
  const statusCol = find(["status", "state", "stage", "result"], "text/category");
  const dateCol = find(["date", "time", "created", "posted", "at"], "date");

  // Fallback: assign unused text columns in order
  const usedText = new Set([nameCol, categoryCol, statusCol].filter((i) => i >= 0));
  const unusedText = textCols.filter((i) => !usedText.has(i));

  return {
    nameCol: nameCol >= 0 ? nameCol : unusedText[0] ?? 0,
    categoryCol: categoryCol >= 0 ? categoryCol : unusedText[1] ?? unusedText[0] ?? 1,
    amountCol: amountCol >= 0 ? amountCol : -1,
    statusCol: statusCol >= 0 ? statusCol : unusedText[2] ?? unusedText[1] ?? -1,
    dateCol,
  };
}

function buildDashboardData(
  name: string,
  headers: string[],
  rows: string[][],
  columnTypes: ("number" | "date" | "text/category")[],
): DashboardData {
  const { nameCol, categoryCol, amountCol, statusCol, dateCol } =
    autoMapColumns(headers, columnTypes);

  const today = new Date().toISOString().split("T")[0];

  const transactions: TransactionRecord[] = rows.map((row, i) => {
    const rawAmt = amountCol >= 0 ? (row[amountCol] ?? "") : "";
    const amt = parseFloat(rawAmt.replace(/[^\d.-]/g, ""));
    const dateStr = dateCol >= 0 ? (row[dateCol] ?? today) : today;
    return {
      id: `${name.replace(/\s+/g, "-").toLowerCase()}-${i}`,
      name: row[nameCol] ?? `Item ${i + 1}`,
      categoryOrPlan: row[categoryCol] ?? "Uncategorized",
      amount: isNaN(amt) ? 0 : amt,
      statusOrType: statusCol >= 0 ? (row[statusCol] ?? "Completed") : "Completed",
      date: dateStr,
      timestamp: Date.parse(dateStr) || 0,
    };
  });

  const sorted = [...transactions].sort((a, b) => a.timestamp - b.timestamp);
  const total = sorted.reduce((s, t) => s + (t.amount as number), 0);
  const avg = sorted.length ? total / sorted.length : 0;
  const half = Math.ceil(sorted.length / 2);
  const firstSum = sorted.slice(0, half).reduce((s, t) => s + (t.amount as number), 0);
  const secondSum = sorted.slice(half).reduce((s, t) => s + (t.amount as number), 0);
  const growth = firstSum ? ((secondSum - firstSum) / firstSum) * 100 : 0;

  const chunk = (arr: TransactionRecord[], n: number) =>
    Array.from({ length: n }, (_, i) =>
      arr.slice(Math.floor((i * arr.length) / n), Math.floor(((i + 1) * arr.length) / n)),
    );

  const chunks6 = chunk(sorted, 6);
  const sparkline = chunks6.map((c) => c.reduce((s, t) => s + (t.amount as number), 0));

  const trendData = chunks6.map((c, i) => {
    let label = `P${i + 1}`;
    if (c.length) {
      try {
        const d = new Date(c[Math.floor(c.length / 2)].date);
        if (!isNaN(d.getTime()))
          label = d.toLocaleDateString(undefined, { month: "short", year: "2-digit" });
      } catch {}
    }
    return {
      label,
      value: Math.round(c.reduce((s, t) => s + (t.amount as number), 0)),
      secondaryValue: c.length,
    };
  });

  const catMap: Record<string, number> = {};
  sorted.forEach((t) => {
    catMap[t.categoryOrPlan] = (catMap[t.categoryOrPlan] ?? 0) + (t.amount as number);
  });
  const palette = ["indigo", "blue", "teal", "cyan", "purple", "pink"];
  const categoryData = Object.entries(catMap)
    .map(([label, value], i) => ({ label, value: Math.round(value), color: palette[i % palette.length] }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const statusMap: Record<string, number> = {};
  sorted.forEach((t) => { statusMap[t.statusOrType] = (statusMap[t.statusOrType] ?? 0) + 1; });
  const hexPalette = ["#6366f1", "#3b82f6", "#10b981", "#f59e0b", "#06b6d4", "#ec4899"];
  const totalCount = sorted.length || 1;
  const compositionData = Object.entries(statusMap)
    .map(([label, count], i) => ({ label, value: Math.round((count / totalCount) * 100), color: hexPalette[i % hexPalette.length] }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 4);

  const compSum = compositionData.reduce((s, x) => s + x.value, 0);
  if (compositionData.length && compSum !== 100) compositionData[0].value += 100 - compSum;

  return {
    kpiCards: [
      { title: "Aggregate Value", value: total.toLocaleString(undefined, { maximumFractionDigits: 0 }), changeValue: +growth.toFixed(1), sparklineData: sparkline, unitPrefix: "$" },
      { title: "Record Count", value: sorted.length.toString(), changeValue: 0, sparklineData: sparkline.map((_, i) => i + 1) },
      { title: "Average Value", value: avg.toLocaleString(undefined, { maximumFractionDigits: 2 }), changeValue: +(growth * 0.4).toFixed(1), sparklineData: sparkline.map((v) => +(v / (sorted.length / 6 || 1)).toFixed(2)), unitPrefix: "$" },
      { title: "Categories", value: String(categoryData.length), changeValue: 0, sparklineData: Array(6).fill(categoryData.length) },
    ],
    mainTrendData: trendData,
    categoryData,
    compositionData,
    transactions: sorted,
    rawHeaders: headers,
    columnTypes,
  };
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function DashboardView() {
  const dispatch = useAppDispatch();
  const activeDataset = useAppSelector((state) => state.ui.activeDataset);
  const customDatasets = useAppSelector((state) => state.ui.customDatasets);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pendingUpload, setPendingUpload] = useState<{
    filename: string;
    headers: string[];
    rows: string[][];
    columnTypes: ("number" | "date" | "text/category")[];
  } | null>(null);
  const [pendingDatasetName, setPendingDatasetName] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const activeData: DashboardData | null =
    activeDataset === "saas"
      ? SAAS_METRICS_DATA
      : activeDataset === "finance"
        ? FINANCE_DATA
        : (customDatasets.find((d) => d.id === activeDataset)?.data ?? null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) handleCSVFile(e.dataTransfer.files[0]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) handleCSVFile(e.target.files[0]);
  };

  const handleCSVFile = (file: File) => {
    setUploadError(null);

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setUploadError("Only .csv files are supported.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File exceeds 10 MB. Please upload a smaller dataset.");
      return;
    }

    Papa.parse<string[]>(file, {
      skipEmptyLines: true,
      // PapaParse handles BOM and encoding automatically when given a File
      complete: (results) => {
        const rows = results.data;

        if (rows.length < 2) {
          setUploadError("CSV must have a header row and at least one data row.");
          return;
        }
        if (rows[0].length < 2) {
          setUploadError("CSV must have at least 2 columns. Single-column files are not supported.");
          return;
        }

        const headers = rows[0].map((h) => h.trim());
        const dataRows = rows.slice(1).map((r) => r.map((c) => c.trim()));
        const columnTypes = inferColumnTypes(headers, dataRows);

        let initialName = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
        initialName = initialName.charAt(0).toUpperCase() + initialName.slice(1);

        setPendingUpload({ filename: file.name, headers, rows: dataRows, columnTypes });
        setPendingDatasetName(initialName);
      },
      error: (err) => {
        setUploadError(`Failed to parse CSV: ${err.message}`);
      },
    });
  };

  const handleGenerateDashboard = () => {
    if (!pendingUpload || !pendingDatasetName.trim()) return;
    const { headers, rows, columnTypes } = pendingUpload;
    const data = buildDashboardData(pendingDatasetName.trim(), headers, rows, columnTypes);
    const newId = "custom_" + Date.now();
    dispatch(addCustomDataset({ id: newId, name: pendingDatasetName.trim(), data }));
    dispatch(setActiveDataset(newId));
    setPendingUpload(null);
    setPendingDatasetName("");
  };

  // ── Schema confirmation screen ──────────────────────────────────────────
  if (pendingUpload) {
    return (
      <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
        <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-3xl shadow-xs p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <span className="px-2.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-650 dark:text-indigo-400 text-[10px] font-extrabold tracking-widest rounded-lg uppercase border border-indigo-100 dark:border-indigo-900/30">
              Active Intake Parser
            </span>
            <h3 className="text-xl font-bold text-slate-800 dark:text-neutral-50 tracking-tight">
              Confirm Custom Schema
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed font-semibold">
              Detected{" "}
              <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                {pendingUpload.headers.length} columns
              </span>{" "}
              in{" "}
              <code className="px-1.5 py-0.5 bg-slate-100 dark:bg-neutral-800 rounded font-mono text-[11px]">
                {pendingUpload.filename}
              </code>
              . Adjust column types if auto-detection was wrong.
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-extrabold text-slate-400 dark:text-neutral-500 uppercase tracking-widest block">
              Dataset Name
            </label>
            <input
              type="text"
              value={pendingDatasetName}
              onChange={(e) => setPendingDatasetName(e.target.value)}
              placeholder="e.g. Q2 Performance Log"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-800/10 text-xs font-semibold focus:outline-hidden focus:border-indigo-500 dark:focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-slate-400 dark:text-neutral-500 uppercase tracking-widest">
              Detected Columns &amp; Types
            </h4>
            <div className="border border-slate-200 dark:border-neutral-800 rounded-2xl overflow-hidden divide-y divide-slate-100 dark:divide-neutral-800">
              {pendingUpload.headers.map((hdr, idx) => {
                const samples = pendingUpload.rows
                  .slice(0, 3)
                  .map((r) => r[idx])
                  .filter(Boolean)
                  .join(", ");
                return (
                  <div
                    key={idx}
                    className="p-4 bg-slate-50/30 dark:bg-neutral-900/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-slate-800 dark:text-neutral-100">{hdr}</p>
                      {samples && (
                        <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono truncate max-w-xs">
                          {samples}
                        </p>
                      )}
                    </div>
                    <select
                      value={pendingUpload.columnTypes[idx]}
                      onChange={(e) => {
                        const updated = [...pendingUpload.columnTypes];
                        updated[idx] = e.target.value as "number" | "date" | "text/category";
                        setPendingUpload({ ...pendingUpload, columnTypes: updated });
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-neutral-800 bg-white dark:bg-neutral-800 text-xs font-semibold focus:outline-hidden text-slate-700 dark:text-neutral-200 cursor-pointer"
                    >
                      <option value="number">Numeric Value</option>
                      <option value="date">Calendar Date</option>
                      <option value="text/category">Categorical / Text</option>
                    </select>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              onClick={() => { setPendingUpload(null); setUploadError(null); }}
              className="px-4 py-2.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-neutral-400 dark:hover:text-neutral-100 rounded-xl hover:bg-slate-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleGenerateDashboard}
              disabled={!pendingDatasetName.trim()}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:dark:bg-neutral-800 text-white rounded-xl text-xs font-black transition-all shadow-xs cursor-pointer"
            >
              Generate Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Empty state ─────────────────────────────────────────────────────────
  if (!activeDataset || !activeData) {
    return (
      <div className="space-y-6 animate-fade-in py-8">
        <div className="max-w-xl mx-auto py-12 px-6 bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-3xl shadow-xs space-y-8 select-none text-center">
          <div className="space-y-3">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Database size={24} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 dark:text-neutral-50 tracking-tight">
              Active Analytics Playground Empty
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-sm mx-auto leading-relaxed">
              Drop a CSV below to build a tailored dashboard, or load a curated dataset to explore instantly.
            </p>
          </div>

          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 cursor-pointer transition-all flex flex-col items-center justify-center space-y-3 ${
              dragActive
                ? "border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20"
                : "border-slate-200 dark:border-neutral-800 hover:border-slate-300 dark:hover:border-neutral-700 bg-slate-50/50 dark:bg-neutral-800/10"
            }`}
          >
            <input ref={fileInputRef} type="file" onChange={handleFileChange} accept=".csv" className="hidden" />
            <Upload size={32} className="text-slate-400 dark:text-neutral-500 animate-bounce" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-700 dark:text-neutral-300">Drag & Drop your CSV here</p>
              <p className="text-[10px] text-slate-400 dark:text-neutral-500">Max 10 MB · .csv only</p>
            </div>
          </div>

          {uploadError && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-100 dark:border-neutral-800" />
            </div>
            <div className="relative flex justify-center text-[10px] font-extrabold tracking-widest uppercase">
              <span className="bg-white dark:bg-neutral-900 px-3 text-slate-400">Quick Start</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => dispatch(setActiveDataset("saas"))}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-50 hover:bg-slate-100 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-slate-700 dark:text-neutral-200 rounded-xl text-xs font-bold transition-all border border-slate-200 dark:border-neutral-800 cursor-pointer"
            >
              <TrendingUp size={14} className="text-indigo-500" />
              <span>Try SaaS Metrics</span>
            </button>
            <button
              onClick={() => dispatch(setActiveDataset("finance"))}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-50 hover:bg-slate-100 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-slate-700 dark:text-neutral-200 rounded-xl text-xs font-bold transition-all border border-slate-200 dark:border-neutral-800 cursor-pointer"
            >
              <Wallet size={14} className="text-emerald-500" />
              <span>Try Personal Finance</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Active dashboard ────────────────────────────────────────────────────
  return (
    <div className="space-y-6 animate-fade-in">
      <KPICards cards={activeData.kpiCards} isLoading={false} />
      <DashboardCharts
        mainTrendData={activeData.mainTrendData}
        categoryData={activeData.categoryData}
        compositionData={activeData.compositionData}
        datasetType={activeDataset}
      />
      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-neutral-50 tracking-tight">
            Recent Transactions Ledger
          </h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Audited transaction records for current catalog
          </p>
        </div>
        <TransactionsTable
          transactions={activeData.transactions}
          datasetType={activeDataset}
          rawHeaders={activeData.rawHeaders}
          rawRows={activeData.rawRows}
          columnTypes={activeData.columnTypes}
        />
      </div>
    </div>
  );
}
