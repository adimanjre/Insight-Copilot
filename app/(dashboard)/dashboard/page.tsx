import DashboardCharts from "@/app/components/ui/DashboardCharts";
import KPICards from "@/app/components/ui/KPICards";
import TransactionsTable from "@/app/components/ui/TransactionsTable";
import { DashboardData } from "@/app/types";
import React from "react";

export const SAAS_METRICS_DATA: DashboardData = {
  kpiCards: [
    {
      title: "Monthly Recurring Revenue",
      value: "65,000",
      changeValue: 12.4,
      sparklineData: [45000, 48000, 52000, 55000, 60000, 65000],
      unitPrefix: "$",
    },
    {
      title: "Active Users",
      value: "1,842",
      changeValue: 8.7,
      sparklineData: [1200, 1350, 1420, 1600, 1720, 1842],
    },
    {
      title: "Churn Rate",
      value: "2.1",
      changeValue: -14.2, // Redux/negative reduction is positive for churn, but we represent raw % change
      sparklineData: [2.8, 2.7, 2.5, 2.4, 2.2, 2.1],
      unitSuffix: "%",
    },
    {
      title: "ARPU (Avg Revenue Per User)",
      value: "35.28",
      changeValue: 3.4,
      sparklineData: [33.5, 33.8, 34.1, 34.5, 35.0, 35.28],
      unitPrefix: "$",
    },
  ],
  mainTrendData: [
    { label: "Jan", value: 45000, secondaryValue: 1200 },
    { label: "Feb", value: 48000, secondaryValue: 1350 },
    { label: "Mar", value: 52000, secondaryValue: 1420 },
    { label: "Apr", value: 55000, secondaryValue: 1600 },
    { label: "May", value: 60000, secondaryValue: 1720 },
    { label: "Jun", value: 65000, secondaryValue: 1842 },
  ],
  categoryData: [
    { label: "Self-Serve", value: 24200, color: "indigo" },
    { label: "SMB Sales", value: 18500, color: "blue" },
    { label: "Mid-Market", value: 12100, color: "teal" },
    { label: "Enterprise", value: 10200, color: "cyan" },
  ],
  compositionData: [
    { label: "Startup Plan", value: 15, color: "#6366f1" },
    { label: "Growth Plan", value: 35, color: "#3b82f6" },
    { label: "Scale Plan", value: 40, color: "#10b981" },
    { label: "Custom Enterprise", value: 10, color: "#06b6d4" },
  ],
  transactions: [
    {
      id: "tx-101",
      name: "Acme Corp",
      categoryOrPlan: "Custom Enterprise",
      amount: 3200,
      statusOrType: "Paid",
      date: "2026-06-12",
      timestamp: 1781222400000,
    },
    {
      id: "tx-102",
      name: "Bolt Services Inc",
      categoryOrPlan: "Scale Plan",
      amount: 499,
      statusOrType: "Paid",
      date: "2026-06-11",
      timestamp: 1781136000000,
    },
    {
      id: "tx-103",
      name: "Capsule Group LLC",
      categoryOrPlan: "Growth Plan",
      amount: 199,
      statusOrType: "Paid",
      date: "2026-06-11",
      timestamp: 1781136000000,
    },
    {
      id: "tx-104",
      name: "DevOS Media",
      categoryOrPlan: "Startup Plan",
      amount: 79,
      statusOrType: "Failed",
      date: "2026-06-10",
      timestamp: 1781049600000,
    },
    {
      id: "tx-105",
      name: "Echo Analytics",
      categoryOrPlan: "Scale Plan",
      amount: 499,
      statusOrType: "Paid",
      date: "2026-06-09",
      timestamp: 1780963200000,
    },
    {
      id: "tx-106",
      name: "Flux Studios",
      categoryOrPlan: "Growth Plan",
      amount: 199,
      statusOrType: "Pending",
      date: "2026-06-08",
      timestamp: 1780876800000,
    },
    {
      id: "tx-107",
      name: "Gridly Co",
      categoryOrPlan: "Custom Enterprise",
      amount: 1800,
      statusOrType: "Paid",
      date: "2026-06-08",
      timestamp: 1780876800000,
    },
    {
      id: "tx-108",
      name: "Helio Power",
      categoryOrPlan: "Startup Plan",
      amount: 79,
      statusOrType: "Paid",
      date: "2026-06-07",
      timestamp: 1780790400000,
    },
    {
      id: "tx-109",
      name: "Infinite Web",
      categoryOrPlan: "Growth Plan",
      amount: 199,
      statusOrType: "Paid",
      date: "2026-06-06",
      timestamp: 1780704000000,
    },
  ],
};

const page = () => {
  let activeData: DashboardData | null = null;
  activeData = SAAS_METRICS_DATA;
  const isLoading = false;
  const activeDataset = "saas";
  return (
    <div className="space-y-6 animate-fade-in">
      {/* KPI cards section */}
      <KPICards cards={activeData?.kpiCards || []} isLoading={isLoading} />

      {/* Central trend / allocation charts section */}
      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 h-56 animate-pulse"></div>
          <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 h-56 animate-pulse"></div>
        </div>
      ) : (
        <DashboardCharts
          mainTrendData={activeData?.mainTrendData || []}
          categoryData={activeData?.categoryData || []}
          compositionData={activeData?.compositionData || []}
          datasetType={activeDataset}
        />
      )}

      {/* Transactions list table section */}
      <div className="space-y-3">
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-neutral-50 tracking-tight">
            Recent Transactions Ledger
          </h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400">
            Audited transaction records for current catalog
          </p>
        </div>

        {isLoading ? (
          <div className="bg-white dark:bg-neutral-900 p-8 rounded-2xl h-44 animate-pulse"></div>
        ) : (
          <TransactionsTable
            transactions={activeData?.transactions || []}
            datasetType={activeDataset}
            rawHeaders={activeData?.rawHeaders}
            rawRows={activeData?.rawRows}
            columnTypes={activeData?.columnTypes}
          />
        )}
      </div>
    </div>
  );
};

export default page;
