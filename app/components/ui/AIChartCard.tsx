import React, { useMemo } from "react";
import { AIChatChart } from "../../types";

interface AIChartCardProps {
  chart: AIChatChart;
}

export default function AIChartCard({ chart }: AIChartCardProps) {
  const { title, type, data } = chart;

  // Max value helper
  const maxVal = useMemo(() => {
    if (!data || data.length === 0) return 1;
    return Math.max(...data.map((d) => d.value), 1);
  }, [data]);

  // Color map
  const colors = [
    "#6366f1",
    "#10b981",
    "#3b82f6",
    "#f59e0b",
    "#ec4899",
    "#8b5cf6",
    "#14b8a6",
  ];

  if (type === "bar") {
    return (
      <div className="mt-3 bg-white dark:bg-neutral-950 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
        <p className="text-[10px] font-bold text-slate-500 dark:text-neutral-450 uppercase tracking-wider mb-2">
          {title}
        </p>
        <div className="space-y-2">
          {data.map((item, idx) => {
            const widthPct = (item.value / maxVal) * 100;
            return (
              <div key={idx} className="space-y-0.5">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="font-semibold text-slate-600 dark:text-neutral-300">
                    {item.label}
                  </span>
                  <span className="font-extrabold text-slate-950 dark:text-white font-mono">
                    ${item.value.toLocaleString()}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-neutral-900 rounded-full">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: colors[idx % colors.length],
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === "donut") {
    const total = data.reduce((sum, d) => sum + d.value, 0);
    return (
      <div className="mt-3 bg-white dark:bg-neutral-950 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
        <p className="text-[10px] font-bold text-slate-500 dark:text-neutral-450 uppercase tracking-wider mb-2.5">
          {title}
        </p>
        <div className="flex items-center gap-3">
          {/* Custom micro horizontal stacked bar for donut fallback inside layout */}
          <div className="flex-1 space-y-2">
            <div className="h-2 w-full rounded-full overflow-hidden flex">
              {data.map((item, idx) => {
                const widthPct = (item.value / total) * 100;
                return (
                  <div
                    key={idx}
                    className="h-full"
                    title={`${item.label}: ${Math.round(widthPct)}%`}
                    style={{
                      width: `${widthPct}%`,
                      backgroundColor: colors[idx % colors.length],
                    }}
                  />
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {data.map((item, idx) => {
                const percentage = Math.round((item.value / total) * 100);
                return (
                  <div
                    key={idx}
                    className="flex items-center gap-1 text-[10px]"
                  >
                    <div
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: colors[idx % colors.length] }}
                    />
                    <span className="text-slate-550 dark:text-neutral-400 truncate flex-1">
                      {item.label}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-neutral-100 font-mono">
                      {percentage}%
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Draw Line trend Chart
  if (type === "line") {
    const minVal = Math.min(...data.map((d) => d.value));
    const range = maxVal - minVal === 0 ? 1 : maxVal - minVal;

    // Draw micro path points
    const points = data
      .map((item, i) => {
        const x = (i / (data.length - 1)) * 140 + 10;
        const y = 35 - ((item.value - minVal) / range) * 25;
        return `${i === 0 ? "M" : "L"} ${x} ${y}`;
      })
      .join(" ");

    return (
      <div className="mt-3 bg-white dark:bg-neutral-950 p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs">
        <p className="text-[10px] font-bold text-slate-500 dark:text-neutral-450 uppercase tracking-wider mb-1.5">
          {title}
        </p>
        <div className="h-10 w-full relative">
          <svg
            className="w-full h-full"
            viewBox="0 0 160 40"
            preserveAspectRatio="none"
          >
            <path
              d={points}
              fill="none"
              stroke="#6366f1"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="flex justify-between text-[9px] text-slate-400 dark:text-neutral-500 font-semibold font-mono mt-1">
          <span>
            {data[0]?.label} (${data[0]?.value})
          </span>
          <span>
            {data[data.length - 1]?.label} (${data[data.length - 1]?.value})
          </span>
        </div>
      </div>
    );
  }

  return null;
}
