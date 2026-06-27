"use client";
import React, { useState, useRef } from "react";
import {
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Database,
  Trash2,
} from "lucide-react";
import { DatasetType } from "../../types";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  addCustomDataset,
  removeCustomDataset,
  setActiveDataset,
} from "../../store/uiSlice";
import { deleteInsights } from "../../lib/idb";
import FileUpload from "@/app/components/ui/FileUpload";
import { csvParser } from "@/app/lib/parse";
import SchemaConfirmation from "@/app/components/ui/SchemaConfirmation";
import { buildDashboardData } from "@/app/lib/buildDashboard";

export default function DatasetsView() {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [parsing, setParsing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDatasetName, setPendingDatasetName] = useState("");
  const [pendingUpload, setPendingUpload] = useState<{
    filename: string;
    headers: string[];
    rows: string[][];
    columnTypes: ("number" | "date" | "text/category")[];
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleCSVFile = async (file: File) => {
    setError(null);
    setParsing(true);
    if (!file.name.toLowerCase().endsWith(".csv")) {
      setError("Only .csv files are supported.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File exceeds 10 MB. Please upload a smaller dataset.");
      return;
    }

    try {
      const { initialName, pendingDataSetName } = await csvParser(file);
      setPendingUpload(pendingDataSetName);
      setPendingDatasetName(initialName);
    } catch (error: unknown) {
      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Something Went Wrong!");
        console.error(error);
      }
    } finally {
      setParsing(false);
    }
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
  const dispatch = useAppDispatch();
  const customDatasets = useAppSelector((state) => state.ui.customDatasets);
  const activeDataset = useAppSelector((state) => state.ui.activeDataset);

  const onSelectDataset = (id: string) =>
    dispatch(setActiveDataset(id as DatasetType));

  const onDeleteDataset = (id: string) => {
    dispatch(removeCustomDataset(id));
    if (activeDataset === id) dispatch(setActiveDataset(null));
    deleteInsights(id);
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

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-fade-in select-none">
      {/* Top Header Card */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl relative overflow-hidden flex flex-col justify-between min-h-[140px]">
        <div className="absolute right-0 bottom-0 opacity-10 translate-x-12 translate-y-12">
          <Database size={180} className="text-white" />
        </div>

        <div className="space-y-2">
          <span className="px-2.5 py-0.5 bg-indigo-950/60 text-indigo-300 text-[10px] font-extrabold tracking-widest rounded-lg uppercase border border-indigo-900/40">
            Source Manager
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Datasets Control
          </h3>
          <p className="text-xs text-slate-400 max-w-lg leading-relaxed font-semibold">
            Integrate custom raw data directly into your Insight Copilot
            dashboards. Drop raw spreadsheet records and visual metrics align
            instantaneously.
          </p>
        </div>
      </div>

      {/* Grid: Configured Databases & Upload Box */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: List of Current Datasets */}
        <div className="lg:col-span-5 bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-slate-200 dark:border-neutral-800 space-y-4">
          <div>
            <h4 className="text-sm font-black text-slate-800 dark:text-neutral-100 tracking-tight">
              Active Repositories
            </h4>
            <p className="text-xs text-slate-400 dark:text-neutral-500">
              Current available data contexts inside the engine
            </p>
          </div>

          <div className="space-y-2.5">
            {customDatasets.map((ds) => {
              const isActive = activeDataset === ds.id;
              const Icon = FileSpreadsheet;
              return (
                <div
                  key={ds.id}
                  className={`p-3.5 rounded-xl border transition-all flex items-center justify-between group ${
                    isActive
                      ? "bg-indigo-50/50 dark:bg-indigo-950/10 border-indigo-500 text-indigo-950 dark:text-indigo-400 font-bold"
                      : "bg-slate-50/50 dark:bg-neutral-900 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-400 hover:border-slate-400 dark:hover:border-neutral-700"
                  }`}
                >
                  <div
                    onClick={() => onSelectDataset(ds.id)}
                    className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                  >
                    <div
                      className={`p-1.5 rounded-lg ${
                        isActive
                          ? "bg-indigo-600 text-white"
                          : "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600"
                      }`}
                    >
                      <Icon size={15} />
                    </div>
                    <div className="truncate flex-1 min-w-0 pr-2">
                      <p className="text-xs font-bold leading-tight truncate">
                        {ds.name}
                      </p>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase">
                        Custom Upload
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-neutral-800 text-slate-500 font-bold shrink-0">
                      {ds.data.transactions.length} rows
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteDataset(ds.id);
                      }}
                      className="p-1 rounded bg-slate-50 dark:bg-neutral-800 text-slate-400 hover:text-rose-600 dark:hover:bg-rose-955/20 dark:hover:text-rose-450 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      title="Delete dataset"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-slate-50/50 dark:bg-neutral-950/40 rounded-xl border border-slate-100 dark:border-neutral-850 flex items-start gap-2.5 text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed">
            <CheckCircle2
              size={15}
              className="text-emerald-500 shrink-0 mt-0.5"
            />
            <span>
              Select any dataset from the list to synchronize and visually
              re-align dashboards instantly. All charts are responsive.
            </span>
          </div>
        </div>

        {/* Right Column: Upload Wizard / Preview and Map */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Wizard Card */}
          {!pendingUpload && (
            <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-slate-200 dark:border-neutral-800 flex flex-col justify-between">
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-black text-slate-805 dark:text-neutral-150 tracking-tight">
                    Upload Spreadsheet Source
                  </h4>
                  <p className="text-xs text-slate-400 dark:text-neutral-500">
                    Inject raw transaction logs from Google Sheets or Excel
                    (.csv)
                  </p>
                </div>

                {/* Upload drag drop panel */}
                <FileUpload
                  handleDrag={handleDrag}
                  handleDrop={handleDrop}
                  fileInputRef={fileInputRef}
                  dragActive={dragActive}
                  handleFileChange={handleFileChange}
                  parsing={parsing}
                />
                {/* Error Box */}
                {error && (
                  <div className="p-3 bg-rose-50 dark:bg-rose-955/20 border border-rose-150 dark:border-rose-900 rounded-xl flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-400 animate-fade-in">
                    <AlertTriangle
                      size={15}
                      className="shrink-0 mt-0.5 text-rose-500"
                    />
                    <div>
                      <h5 className="font-bold leading-none mb-1">
                        CSV Evaluation Failed
                      </h5>
                      <p className="leading-normal">{error}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          {pendingUpload && (
            <SchemaConfirmation
              pendingUpload={pendingUpload}
              pendingDatasetName={pendingDatasetName}
              setPendingDatasetName={setPendingDatasetName}
              setPendingUpload={setPendingUpload}
              setUploadError={setError}
              handleGenerateDashboard={handleGenerateDashboard}
            />
          )}
        </div>
      </div>
    </div>
  );
}
