"use client";
import React, { useState } from "react";

import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { addCustomDataset, setActiveDataset } from "../../store/uiSlice";
import { DashboardData } from "../../types";
import KPICards from "../../components/ui/KPICards";
import DashboardCharts from "../../components/ui/DashboardCharts";
import TransactionsTable from "../../components/ui/TransactionsTable";
import { AlertCircle, Database } from "lucide-react";
import FileUpload from "@/app/components/ui/FileUpload";
import { csvParser } from "@/app/lib/parse";
import SchemaConfirmation from "@/app/components/ui/SchemaConfirmation";
import { buildDashboardData } from "@/app/lib/buildDashboard";

// ─── Component ───────────────────────────────────────────────────────────────

export default function DashboardView() {
  const dispatch = useAppDispatch();
  const activeDataset = useAppSelector((state) => state.ui.activeDataset);
  const customDatasets = useAppSelector((state) => state.ui.customDatasets);
  const [parsing, setParsing] = useState<boolean>(false);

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
    customDatasets.find((d) => d.id === activeDataset)?.data ?? null;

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

  const handleCSVFile = async (file: File) => {
    setUploadError(null);
    setParsing(true);
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setUploadError("Only .csv files are supported.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File exceeds 10 MB. Please upload a smaller dataset.");
      return;
    }

    try {
      const { initialName, pendingDataSetName } = await csvParser(file);
      setPendingUpload(pendingDataSetName);
      setPendingDatasetName(initialName);
    } catch (error: unknown) {
      if (error instanceof Error) {
        setUploadError(error.message);
      } else {
        setUploadError("Something Went Wrong!");
        console.error(error);
      }
    } finally {
      setParsing(false);
    }
  };

  const handleGenerateDashboard = () => {
    if (!pendingUpload || !pendingDatasetName.trim()) return;
    const { headers, rows, columnTypes } = pendingUpload;
    const data = buildDashboardData(
      pendingDatasetName.trim(),
      headers,
      rows,
      columnTypes,
    );
    const newId = "custom_" + Date.now();
    dispatch(
      addCustomDataset({ id: newId, name: pendingDatasetName.trim(), data }),
    );
    dispatch(setActiveDataset(newId));
    setPendingUpload(null);
    setPendingDatasetName("");
  };

  // ── Schema confirmation screen ──────────────────────────────────────────
  if (pendingUpload) {
    return (
      <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
        <SchemaConfirmation
          pendingUpload={pendingUpload}
          pendingDatasetName={pendingDatasetName}
          setPendingDatasetName={setPendingDatasetName}
          setPendingUpload={setPendingUpload}
          setUploadError={setUploadError}
          handleGenerateDashboard={handleGenerateDashboard}
        />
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
              Upload a CSV file below to build a tailored dashboard from your
              own data.
            </p>
          </div>

          {/* <div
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
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              accept=".csv"
              className="hidden"
            />
            <Upload
              size={32}
              className="text-slate-400 dark:text-neutral-500 animate-bounce"
            />
            <div className="space-y-1">
              <p className="text-xs font-bold text-slate-700 dark:text-neutral-300">
                Drag & Drop your CSV here
              </p>
              <p className="text-[10px] text-slate-400 dark:text-neutral-500">
                Max 10 MB · .csv only
              </p>
            </div>
          </div> */}
          {/* Upload drag drop panel */}
          <FileUpload
            handleDrag={handleDrag}
            handleDrop={handleDrop}
            fileInputRef={fileInputRef}
            dragActive={dragActive}
            handleFileChange={handleFileChange}
            parsing={parsing}
          />

          {uploadError && (
            <div className="p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}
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
          rawHeaders={activeData.rawHeaders}
          rawRows={activeData.rawRows}
          columnTypes={activeData.columnTypes}
        />
      </div>
    </div>
  );
}
