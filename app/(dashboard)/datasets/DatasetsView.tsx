"use client";
import React, { useState, useRef } from "react";
import {
  Upload,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Database,
  Columns,
  Plus,
  Trash2,
  ArrowRight,
  Loader2,
  FileText,
} from "lucide-react";
import { DashboardData, DatasetType, TransactionRecord } from "../../types";

interface DatasetsViewProps {
  onAddDataset: (name: string, data: DashboardData) => void;
  customDatasets: { id: string; name: string; data: DashboardData }[];
  onDeleteDataset: (id: string) => void;
  onSelectDataset: (id: string) => void;
  activeDataset: string;
}

// Simple robust CSV parser which handles quotes and commas
function parseCSV(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [];
  let inQuotes = false;
  let currentVal = "";

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];
    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentVal += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      row.push(currentVal.trim());
      currentVal = "";
    } else if ((char === "\r" || char === "\n") && !inQuotes) {
      row.push(currentVal.trim());
      currentVal = "";
      if (row.length > 1 || (row.length === 1 && row[0] !== "")) {
        lines.push(row);
      }
      row = [];
      if (char === "\r" && nextChar === "\n") {
        i++; // skip \n
      }
    } else {
      currentVal += char;
    }
  }
  if (currentVal || row.length > 0) {
    row.push(currentVal.trim());
    if (row.length > 1 || (row.length === 1 && row[0] !== "")) {
      lines.push(row);
    }
  }
  return lines;
}

export default function DatasetsView() {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [parsing, setParsing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Parsed raw rows
  const [parsedRows, setParsedRows] = useState<string[][] | null>(null);
  const [datasetName, setDatasetName] = useState<string>("");

  // Column Mappings indices
  const [nameCol, setNameCol] = useState<number>(0);
  const [categoryCol, setCategoryCol] = useState<number>(0);
  const [amountCol, setAmountCol] = useState<number>(0);
  const [statusCol, setStatusCol] = useState<number>(0);
  const [dateCol, setDateCol] = useState<number>(0);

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

  const processFileText = (text: string, filename: string) => {
    setParsing(true);
    setError(null);

    // Simulate real parsing time
    setTimeout(() => {
      try {
        const rows = parseCSV(text);
        if (rows.length < 2) {
          throw new Error(
            "CSV file must contain a header row and at least one data row.",
          );
        }

        const headers = rows[0];
        if (headers.length < 2) {
          throw new Error(
            "Failed to detect valid columns in CSV. Check spacing and delimiters.",
          );
        }

        // Auto detect mappings based on headers
        let nCol = 0;
        let cCol = 0;
        let aCol = 0;
        let sCol = 0;
        let dCol = 0;

        headers.forEach((h, idx) => {
          const title = h.toLowerCase();
          if (
            title.includes("name") ||
            title.includes("title") ||
            title.includes("desc") ||
            title.includes("merchant") ||
            title.includes("customer")
          ) {
            nCol = idx;
          } else if (
            title.includes("category") ||
            title.includes("plan") ||
            title.includes("department") ||
            title.includes("group")
          ) {
            cCol = idx;
          } else if (
            title.includes("amount") ||
            title.includes("value") ||
            title.includes("price") ||
            title.includes("cost") ||
            title.includes("revenue") ||
            title.includes("sum")
          ) {
            aCol = idx;
          } else if (
            title.includes("status") ||
            title.includes("type") ||
            title.includes("stage")
          ) {
            sCol = idx;
          } else if (
            title.includes("date") ||
            title.includes("time") ||
            title.includes("created") ||
            title.includes("posted")
          ) {
            dCol = idx;
          }
        });

        // Set state
        // If some columns are same, make sure defaults are unique as best guess
        setNameCol(nCol);
        setCategoryCol(cCol === nCol ? Math.min(1, headers.length - 1) : cCol);
        setAmountCol(aCol === nCol ? Math.min(2, headers.length - 1) : aCol);
        setStatusCol(sCol === nCol ? Math.min(3, headers.length - 1) : sCol);
        setDateCol(dCol === nCol ? Math.min(4, headers.length - 1) : dCol);

        setParsedRows(rows);
        setDatasetName(filename.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " "));
      } catch (err: any) {
        setError(
          err.message ||
            "An unexpected error occurred while parsing the CSV file.",
        );
        setParsedRows(null);
      } finally {
        setParsing(false);
      }
    }, 600);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.name.endsWith(".csv") || file.type === "text/csv") {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            processFileText(event.target.result as string, file.name);
          }
        };
        reader.readAsText(file);
      } else {
        setError("Only valid CSV files (.csv) are supported.");
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          processFileText(event.target.result as string, file.name);
        }
      };
      reader.readAsText(file);
    }
  };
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
  const [activeDataset, setDataset] = useState<DatasetType | null>(null);
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "datasets" | "insights" | "settings"
  >("dashboard");
  const onAddDataset = (name: string, dData: DashboardData) => {
    const newId = "custom_" + Date.now();
    setCustomDatasets((prev) => [...prev, { id: newId, name, data: dData }]);
    setDataset(newId);
    setActiveTab("dashboard");
  };

  const onSelectDataset = (id: string) => setDataset(id);

  const onDeleteDataset = (id: string) => {
    setCustomDatasets((prev) => prev.filter((ds) => ds.id !== id));
    if (activeDataset === id) setDataset(null);
  };

  const handleConfirmDataset = () => {
    if (!parsedRows || parsedRows.length < 2 || !datasetName) return;

    const headers = parsedRows[0];
    const dataRows = parsedRows.slice(1);

    // Transform into standard transactions list
    const transactions: TransactionRecord[] = dataRows.map((row, index) => {
      // Clean amount: strip dollar sign and commas
      const rawAmt = row[amountCol] || "";
      const parsedAmt = parseFloat(rawAmt.replace(/[^\d.-]/g, ""));
      const finalAmt = isNaN(parsedAmt) ? 0 : parsedAmt;

      const dateStr = row[dateCol] || new Date().toISOString().split("T")[0];

      return {
        id: `custom-tx-${Date.now()}-${index}`,
        name: row[nameCol] || `Item ${index + 1}`,
        categoryOrPlan: row[categoryCol] || "Uncategorized",
        amount: finalAmt,
        statusOrType: row[statusCol] || "Completed",
        date: dateStr,
        timestamp: Date.parse(dateStr) || Date.now(),
      };
    });

    // 1. Sort transactions by timestamp ascending
    const sortedTxs = [...transactions].sort(
      (a, b) => a.timestamp - b.timestamp,
    );

    // 2. Compute KPI Metrics
    const totalAmount = sortedTxs.reduce(
      (sum, tx) =>
        sum +
        (typeof tx.amount === "number"
          ? tx.amount
          : parseFloat(tx.amount || "0")),
      0,
    );
    const avgAmount = sortedTxs.length ? totalAmount / sortedTxs.length : 0;

    // Divide chronologically to find percentage direction
    const half = Math.ceil(sortedTxs.length / 2);
    const firstHalf = sortedTxs.slice(0, half);
    const secondHalf = sortedTxs.slice(half);

    const firstHalfSum = firstHalf.reduce(
      (sum, tx) => sum + (tx.amount as number),
      0,
    );
    const secondHalfSum = secondHalf.reduce(
      (sum, tx) => sum + (tx.amount as number),
      0,
    );
    const amountGrowth = firstHalfSum
      ? ((secondHalfSum - firstHalfSum) / firstHalfSum) * 100
      : 5.4;

    const firstHalfCount = firstHalf.length || 1;
    const secondHalfCount = secondHalf.length;
    const countGrowth =
      ((secondHalfCount - firstHalfCount) / firstHalfCount) * 100;

    // Build KPI sparklines by split intervals (6 chunks)
    const getSparkline = (
      list: TransactionRecord[],
      extractVal: (tx: TransactionRecord) => number,
    ) => {
      if (list.length < 6) {
        return [10, 20, 30, 40, 50, 60].map((_, i) =>
          list[i % list.length] ? extractVal(list[i % list.length]) : 20,
        );
      }
      const chunkSize = Math.ceil(list.length / 6);
      const points: number[] = [];
      for (let i = 0; i < 6; i++) {
        const chunk = list.slice(i * chunkSize, (i + 1) * chunkSize);
        if (chunk.length) {
          const sum = chunk.reduce((s, tx) => s + extractVal(tx), 0);
          points.push(Number(sum.toFixed(1)));
        } else {
          points.push(points[points.length - 1] || 0);
        }
      }
      return points;
    };

    // Calculate Unique Categories
    const categoriesSet = new Set(sortedTxs.map((t) => t.categoryOrPlan));
    const uniqueCategories = Array.from(categoriesSet);

    const kpiCards = [
      {
        title: "Aggregate Value Sum",
        value: totalAmount.toLocaleString(undefined, {
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }),
        changeValue: Number(amountGrowth.toFixed(1)),
        sparklineData: getSparkline(sortedTxs, (tx) => tx.amount as number),
        unitPrefix: "$",
      },
      {
        title: "Transaction Volume",
        value: sortedTxs.length.toLocaleString(),
        changeValue: Number(countGrowth.toFixed(1)),
        sparklineData: getSparkline(sortedTxs, () => 1),
      },
      {
        title: "Average Transaction",
        value: avgAmount.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        changeValue: Number((amountGrowth * 0.4).toFixed(1)), // conservative relative change
        sparklineData: getSparkline(sortedTxs, (tx) => tx.amount as number).map(
          (v) => Number((v / (sortedTxs.length / 6 || 1)).toFixed(2)),
        ),
        unitPrefix: "$",
      },
      {
        title: "Mapped Categories",
        value: uniqueCategories.length.toString(),
        changeValue: 0.0,
        sparklineData: [
          uniqueCategories.length,
          uniqueCategories.length,
          uniqueCategories.length,
          uniqueCategories.length,
          uniqueCategories.length,
          uniqueCategories.length,
        ],
      },
    ];

    // 3. Main Trend Data (Bucketed to 6 points)
    const trendChunkSize = Math.ceil(sortedTxs.length / 6) || 1;
    const mainTrendData = Array.from({ length: 6 }).map((_, i) => {
      const chunk = sortedTxs.slice(
        i * trendChunkSize,
        (i + 1) * trendChunkSize,
      );
      let label = `P${i + 1}`;
      if (chunk.length > 0) {
        const midIdx = Math.floor(chunk.length / 2);
        const rawDate = chunk[midIdx].date;
        try {
          const parsedD = new Date(rawDate);
          if (!isNaN(parsedD.getTime())) {
            // "Jan '26" format
            label = parsedD.toLocaleDateString(undefined, {
              month: "short",
              year: "2-digit",
            });
          } else {
            label = rawDate.slice(-5); // fallback string fragment
          }
        } catch {
          label = rawDate;
        }
      }
      const sum = chunk.reduce((s, tx) => s + (tx.amount as number), 0);
      const count = chunk.length;
      return {
        label,
        value: Math.round(sum),
        secondaryValue: count,
      };
    });

    // 4. Category Data
    const categorySumMap: Record<string, number> = {};
    sortedTxs.forEach((tx) => {
      categorySumMap[tx.categoryOrPlan] =
        (categorySumMap[tx.categoryOrPlan] || 0) + (tx.amount as number);
    });

    const colorsPalette = ["indigo", "blue", "teal", "cyan", "purple", "pink"];
    const categoryData = Object.entries(categorySumMap)
      .map(([label, value], idx) => ({
        label,
        value: Math.round(value),
        color: colorsPalette[idx % colorsPalette.length],
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    // 5. Composition Percentage (group by statusOrType or categories as breakdown fallback)
    const statusCountMap: Record<string, number> = {};
    sortedTxs.forEach((tx) => {
      statusCountMap[tx.statusOrType] =
        (statusCountMap[tx.statusOrType] || 0) + 1;
    });

    const hexPalette = [
      "#6366f1",
      "#3b82f6",
      "#10b981",
      "#f59e0b",
      "#06b6d4",
      "#ec4899",
    ];
    const totalCount = sortedTxs.length || 1;
    const compositionData = Object.entries(statusCountMap)
      .map(([label, count], idx) => ({
        label,
        value: Math.round((count / totalCount) * 100),
        color: hexPalette[idx % hexPalette.length],
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 4);

    // If composition sum doesn't reach or exceeds 100 because of rounding, calibrate
    const compSum = compositionData.reduce((s, x) => s + x.value, 0);
    if (compositionData.length > 0 && compSum !== 100 && compSum > 0) {
      compositionData[0].value += 100 - compSum;
    }

    const payload: DashboardData = {
      kpiCards,
      mainTrendData,
      categoryData,
      compositionData,
      transactions: sortedTxs,
    };

    onAddDataset(datasetName, payload);

    // Reset wizard
    setParsedRows(null);
    setDatasetName("");
    setError(null);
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
            {/* Built-in Defaults */}
            <div
              onClick={() => onSelectDataset("saas")}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                activeDataset === "saas"
                  ? "bg-indigo-50/50 dark:bg-indigo-950/10 border-indigo-500 text-indigo-950 dark:text-indigo-400 font-bold"
                  : "bg-slate-50/50 dark:bg-neutral-900 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-400 hover:border-slate-300 dark:hover:border-neutral-750"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-1.5 rounded-lg ${activeDataset === "saas" ? "bg-indigo-600 text-white" : "bg-slate-200/60 dark:bg-neutral-800"}`}
                >
                  <Database size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold leading-tight">
                    SaaS Metrics
                  </p>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">
                    Built-In Dataset
                  </span>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-neutral-805 text-slate-500 font-bold">
                9 rows
              </span>
            </div>

            <div
              onClick={() => onSelectDataset("finance")}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                activeDataset === "finance"
                  ? "bg-indigo-50/50 dark:bg-indigo-950/10 border-indigo-500 text-indigo-950 dark:text-indigo-400 font-bold"
                  : "bg-slate-50/50 dark:bg-neutral-900 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-400 hover:border-slate-300 dark:hover:border-neutral-750"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`p-1.5 rounded-lg ${activeDataset === "finance" ? "bg-indigo-600 text-white" : "bg-slate-200/60 dark:bg-neutral-800"}`}
                >
                  <Database size={15} />
                </div>
                <div>
                  <p className="text-xs font-bold leading-tight">
                    Personal Finance
                  </p>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase">
                    Built-In Dataset
                  </span>
                </div>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-neutral-855 text-slate-500 font-bold">
                9 rows
              </span>
            </div>

            {/* Custom User Uploaded Datasets */}
            {customDatasets.map((ds) => (
              <div
                key={ds.id}
                className={`p-3.5 rounded-xl border transition-all flex items-center justify-between group ${
                  activeDataset === ds.id
                    ? "bg-indigo-50/50 dark:bg-indigo-950/10 border-indigo-500 text-indigo-950 dark:text-indigo-455 font-bold"
                    : "bg-slate-50/50 dark:bg-neutral-900 border-slate-200 dark:border-neutral-800 text-slate-600 dark:text-neutral-400 hover:border-slate-400 dark:hover:border-neutral-700"
                }`}
              >
                <div
                  onClick={() => onSelectDataset(ds.id)}
                  className="flex items-center gap-3 cursor-pointer flex-1 min-w-0"
                >
                  <div
                    className={`p-1.5 rounded-lg ${activeDataset === ds.id ? "bg-indigo-600 text-white" : "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600"}`}
                  >
                    <FileSpreadsheet size={15} />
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
                    title="Delete custom dataset"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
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
          <div className="bg-white dark:bg-neutral-900 p-6 rounded-2xl border border-slate-200 dark:border-neutral-800 flex flex-col justify-between">
            {!parsedRows && (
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
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer flex flex-col items-center justify-center gap-3 transition-all ${
                    dragActive
                      ? "border-indigo-500 bg-indigo-50/20 dark:bg-indigo-950/10"
                      : "border-slate-200 dark:border-neutral-800 bg-slate-50/40 dark:bg-neutral-905 hover:border-slate-300 dark:hover:border-neutral-700"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={handleFileChange}
                    id="csv-file-input"
                  />

                  {parsing ? (
                    <div className="flex flex-col items-center gap-2 animate-pulse py-4">
                      <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
                      <p className="text-xs font-bold text-slate-600 dark:text-neutral-300">
                        Evaluating tabular rows...
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 py-4">
                      <div className="mx-auto w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center">
                        <Upload size={20} />
                      </div>

                      <div className="space-y-1">
                        <p className="text-xs font-bold text-slate-705 dark:text-neutral-200">
                          Drag and drop your transaction CSV here
                        </p>
                        <p className="text-[11px] text-slate-400">
                          or click to browse local files
                        </p>
                      </div>

                      <div className="pt-2 text-[10px] text-slate-400/80 uppercase font-bold tracking-wider">
                        Supported Format • Comma-Delimited text (*.csv)
                      </div>
                    </div>
                  )}
                </div>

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
            )}

            {/* If Parsed and mapping is active */}
            {parsedRows && parsedRows.length > 0 && (
              <div className="space-y-6">
                {/* Wizard Title */}
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-neutral-805 pb-3">
                  <div>
                    <h4 className="text-sm font-black text-slate-800 dark:text-neutral-100 flex items-center gap-1.5">
                      <FileSpreadsheet className="text-emerald-500" size={16} />
                      <span>Configure Data Schema</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 dark:text-neutral-500">
                      Auto-detected {parsedRows.length - 1} records. Define
                      column mappings.
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setParsedRows(null);
                      setError(null);
                    }}
                    className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-neutral-200 cursor-pointer p-1"
                  >
                    Clear File
                  </button>
                </div>

                {/* Config inputs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 col-span-2">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                      Repository Name
                    </label>
                    <input
                      type="text"
                      value={datasetName}
                      onChange={(e) => setDatasetName(e.target.value)}
                      placeholder="e.g. Sales Q2"
                      className="w-full bg-slate-50 dark:bg-neutral-850 border border-slate-200 dark:border-neutral-800 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:border-indigo-400 dark:focus:border-indigo-500 transition-colors placeholder:text-slate-400 font-bold dark:text-neutral-50"
                    />
                  </div>

                  {/* Schema Mappers */}
                  <div className="space-y-1.5 col-span-2">
                    <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Columns size={12} className="text-indigo-400" />
                      <span>Column Identifiers</span>
                    </label>
                    <p className="text-[10px] text-slate-400 mb-2">
                      Assign spreadsheet keys to standard transaction fields
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 bg-slate-50/50 dark:bg-neutral-850 rounded-xl border border-slate-100 dark:border-neutral-800">
                      <div className="space-y-1">
                        <span className="text-[9.5px] font-extrabold text-slate-450 dark:text-neutral-400 uppercase tracking-widest">
                          Name / Title
                        </span>
                        <select
                          value={nameCol}
                          onChange={(e) => setNameCol(Number(e.target.value))}
                          className="w-full bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-750 rounded-lg py-1 px-2 text-xs font-semibold focus:outline-hidden text-slate-700 dark:text-neutral-200"
                        >
                          {parsedRows[0].map((h, idx) => (
                            <option key={idx} value={idx}>
                              {h || `Column ${idx + 1}`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9.5px] font-extrabold text-slate-450 dark:text-neutral-400 uppercase tracking-widest">
                          Category / Tag
                        </span>
                        <select
                          value={categoryCol}
                          onChange={(e) =>
                            setCategoryCol(Number(e.target.value))
                          }
                          className="w-full bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-750 rounded-lg py-1 px-2 text-xs font-semibold focus:outline-hidden text-slate-700 dark:text-neutral-200"
                        >
                          {parsedRows[0].map((h, idx) => (
                            <option key={idx} value={idx}>
                              {h || `Column ${idx + 1}`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9.5px] font-extrabold text-slate-450 dark:text-neutral-400 uppercase tracking-widest">
                          Amount / Currency
                        </span>
                        <select
                          value={amountCol}
                          onChange={(e) => setAmountCol(Number(e.target.value))}
                          className="w-full bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-750 rounded-lg py-1 px-2 text-xs font-semibold focus:outline-hidden text-slate-700 dark:text-neutral-200"
                        >
                          {parsedRows[0].map((h, idx) => (
                            <option key={idx} value={idx}>
                              {h || `Column ${idx + 1}`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9.5px] font-extrabold text-slate-450 dark:text-neutral-400 uppercase tracking-widest">
                          Status / Flow Type
                        </span>
                        <select
                          value={statusCol}
                          onChange={(e) => setStatusCol(Number(e.target.value))}
                          className="w-full bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-750 rounded-lg py-1 px-2 text-xs font-semibold focus:outline-hidden text-slate-700 dark:text-neutral-200"
                        >
                          {parsedRows[0].map((h, idx) => (
                            <option key={idx} value={idx}>
                              {h || `Column ${idx + 1}`}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <span className="text-[9.5px] font-extrabold text-slate-450 dark:text-neutral-400 uppercase tracking-widest">
                          Date / Timestamp
                        </span>
                        <select
                          value={dateCol}
                          onChange={(e) => setDateCol(Number(e.target.value))}
                          className="w-full bg-white dark:bg-neutral-800 border border-slate-200 dark:border-neutral-750 rounded-lg py-1 px-2 text-xs font-semibold focus:outline-hidden text-slate-700 dark:text-neutral-200"
                        >
                          {parsedRows[0].map((h, idx) => (
                            <option key={idx} value={idx}>
                              {h || `Column ${idx + 1}`}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Grid Preview (First 5 Rows of Original CSV) */}
                <div className="space-y-2">
                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <FileText size={12} className="text-slate-400" />
                    <span>Raw Content Preview (First 5 Rows)</span>
                  </label>
                  <div className="border border-slate-200 dark:border-neutral-800 rounded-xl overflow-hidden overflow-x-auto bg-slate-50/20 max-h-44 text-[10.5px]">
                    <table className="w-full text-left">
                      <thead className="bg-slate-50 dark:bg-neutral-850 font-bold border-b border-slate-200 dark:border-neutral-850 text-slate-500 dark:text-neutral-450">
                        <tr>
                          {parsedRows[0].map((header, colIdx) => (
                            <th
                              key={colIdx}
                              className={`px-3 py-1.5 leading-tight ${
                                colIdx === nameCol
                                  ? "text-indigo-600 dark:text-indigo-400 font-extrabold"
                                  : colIdx === categoryCol
                                    ? "text-teal-600 dark:text-teal-400 font-extrabold"
                                    : colIdx === amountCol
                                      ? "text-rose-600 dark:text-rose-400 font-extrabold"
                                      : colIdx === statusCol
                                        ? "text-amber-600 dark:text-amber-400 font-extrabold"
                                        : colIdx === dateCol
                                          ? "text-purple-600 dark:text-purple-400 font-extrabold"
                                          : ""
                              }`}
                            >
                              <div
                                className="truncate max-w-[120px]"
                                title={header}
                              >
                                {header || `Col ${colIdx + 1}`}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-neutral-855">
                        {parsedRows.slice(1, 6).map((row, rowIdx) => (
                          <tr
                            key={rowIdx}
                            className="hover:bg-slate-100/50 dark:hover:bg-neutral-800/40 text-slate-600 dark:text-neutral-350"
                          >
                            {parsedRows[0].map((_, colIdx) => (
                              <td
                                key={colIdx}
                                className="px-3 py-1.5 truncate max-w-[120px]"
                                title={row[colIdx] || ""}
                              >
                                {row[colIdx] || ""}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Actions */}
                <button
                  onClick={handleConfirmDataset}
                  disabled={!datasetName.trim()}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:dark:bg-neutral-800 dark:disabled:text-neutral-500 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Build Metric Dashboards</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
