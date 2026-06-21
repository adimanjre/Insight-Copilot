"use client";
import { useAppSelector } from "../../store/hooks";
import { SAAS_METRICS_DATA, FINANCE_DATA } from "../../data/datasets";
import { DashboardData } from "../../types";
import KPICards from "../../components/ui/KPICards";
import DashboardCharts from "../../components/ui/DashboardCharts";
import TransactionsTable from "../../components/ui/TransactionsTable";

export default function DashboardView() {
  const activeDataset = useAppSelector((state) => state.ui.activeDataset);
  const customDatasets = useAppSelector((state) => state.ui.customDatasets);

  const activeData: DashboardData | null =
    activeDataset === "saas"
      ? SAAS_METRICS_DATA
      : activeDataset === "finance"
        ? FINANCE_DATA
        : (customDatasets.find((d) => d.id === activeDataset)?.data ?? null);

  if (!activeDataset || !activeData) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400 dark:text-neutral-500 space-y-2">
        <p className="text-sm font-semibold">No dataset selected</p>
        <p className="text-xs">Choose a dataset from the sidebar to load your dashboard.</p>
      </div>
    );
  }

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
