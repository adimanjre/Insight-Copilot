"use client";

import React, { useState } from "react";
import { MetricPoint, DirectDataPoint } from "../../types";

interface DashboardChartsProps {
  mainTrendData: MetricPoint[];
  categoryData: DirectDataPoint[];
  compositionData: DirectDataPoint[];
  datasetType: string;
}

export default function DashboardCharts({
  mainTrendData,
  categoryData,
  compositionData,
  datasetType,
}: DashboardChartsProps) {
  const [activeTrendTab, setActiveTrendTab] = useState<"primary" | "secondary">(
    "primary",
  );
  const [hoveredTrendIndex, setHoveredTrendIndex] = useState<number | null>(
    null,
  );
  const [hoveredCategoryIndex, setHoveredCategoryIndex] = useState<
    number | null
  >(null);
  const [hoveredDonutIndex, setHoveredDonutIndex] = useState<number | null>(
    null,
  );

  // Setup dynamic labels based on active dataset Type
  const isSaaS = datasetType === "saas";
  const isFinance = datasetType === "finance";
  const trendPrimaryLabel = isSaaS
    ? "MRR Growth"
    : isFinance
      ? "Monthly Income"
      : "Aggregate Value Sum";
  const trendSecondaryLabel = isSaaS
    ? "Active Users"
    : isFinance
      ? "Monthly Spend"
      : "Transaction Volume";

  const trendPrimaryPrefix = "$";
  const trendSecondaryPrefix = isSaaS ? "" : "$";
  const trendPrimarySuffix = "";
  const trendSecondarySuffix = "";

  // Calculate stats for line chart
  const activeValues = mainTrendData.map((d) =>
    activeTrendTab === "primary" ? d.value : d.secondaryValue || 0,
  );
  const minVal = Math.min(...activeValues);
  const maxVal = Math.max(...activeValues);
  const valRange = maxVal - minVal === 0 ? 1 : maxVal - minVal;

  // Render Line & Area path
  const chartHeight = 160;
  const chartWidth = 560; // relative coordinates for SVG viewBox
  const paddingX = 40;
  const paddingY = 20;

  const getPoints = () => {
    return activeValues.map((val, i) => {
      const x =
        paddingX +
        (i / (mainTrendData.length - 1)) * (chartWidth - paddingX * 2);
      const y =
        chartHeight -
        paddingY -
        ((val - minVal) / valRange) * (chartHeight - paddingY * 2);
      return { x, y, value: val, label: mainTrendData[i].label };
    });
  };

  const points = getPoints();
  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${chartHeight - paddingY} L ${points[0].x} ${chartHeight - paddingY} Z`
      : "";

  // Donut slices calculation
  const totalDonutValue = compositionData.reduce((acc, d) => acc + d.value, 0);
  let accumulatedAngle = -90; // start top

  const donutSlices = compositionData.map((slice, i) => {
    const percentage = slice.value / totalDonutValue;
    const angle = percentage * 360;
    const startAngle = accumulatedAngle;
    const endAngle = accumulatedAngle + angle;
    accumulatedAngle += angle;

    // Convert to radial coordinates
    const polarToCartesian = (
      centerX: number,
      centerY: number,
      radius: number,
      angleInDegrees: number,
    ) => {
      const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
      return {
        x: centerX + radius * Math.cos(angleInRadians),
        y: centerY + radius * Math.sin(angleInRadians),
      };
    };

    const drawArc = (
      centerX: number,
      centerY: number,
      radius: number,
      startA: number,
      endA: number,
    ) => {
      const start = polarToCartesian(centerX, centerY, radius, endA);
      const end = polarToCartesian(centerX, centerY, radius, startA);
      const largeArcFlag = endA - startA <= 180 ? "0" : "1";
      return [
        "M",
        start.x,
        start.y,
        "A",
        radius,
        radius,
        0,
        largeArcFlag,
        0,
        end.x,
        end.y,
      ].join(" ");
    };

    return {
      ...slice,
      d: drawArc(80, 80, 50, startAngle, endAngle),
      percentage: Math.round(percentage * 100),
    };
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 select-none">
      {/* 1. Large Trend Area Chart */}
      <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 shadow-xs xl:col-span-2 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-neutral-50 tracking-tight">
                Performance Trend
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Trailing 6 months overview
              </p>
            </div>

            {/* Nav Switch Tabs */}
            <div className="flex gap-1 bg-slate-100 dark:bg-neutral-800 p-1 rounded-lg">
              <button
                onClick={() => {
                  setActiveTrendTab("primary");
                  setHoveredTrendIndex(null);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  activeTrendTab === "primary"
                    ? "bg-white dark:bg-neutral-700 text-indigo-650 dark:text-indigo-400 shadow-xs"
                    : "text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-100"
                }`}
              >
                {trendPrimaryLabel}
              </button>
              <button
                onClick={() => {
                  setActiveTrendTab("secondary");
                  setHoveredTrendIndex(null);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  activeTrendTab === "secondary"
                    ? "bg-white dark:bg-neutral-700 text-indigo-650 dark:text-indigo-400 shadow-xs"
                    : "text-slate-500 dark:text-neutral-400 hover:text-slate-800 dark:hover:text-neutral-100"
                }`}
              >
                {trendSecondaryLabel}
              </button>
            </div>
          </div>

          {/* SVG Line Canvas */}
          <div className="relative pt-2 h-44 w-full">
            {/* Tooltip Float Area */}
            {hoveredTrendIndex !== null && points[hoveredTrendIndex] && (
              <div
                className="absolute z-10 bg-slate-900/95 dark:bg-neutral-950/95 text-white p-2.5 rounded-lg text-[11px] shadow-lg border border-neutral-800 pointer-events-none transition-all duration-150"
                style={{
                  left: `${(points[hoveredTrendIndex].x / chartWidth) * 100}%`,
                  top: `${(points[hoveredTrendIndex].y / chartHeight) * 100 - 35}%`,
                  transform: "translateX(-50%)",
                }}
              >
                <p className="font-semibold text-neutral-400 uppercase tracking-wider text-[9px]">
                  {points[hoveredTrendIndex].label}
                </p>
                <p className="font-bold text-xs mt-0.5">
                  {activeTrendTab === "primary"
                    ? trendPrimaryPrefix
                    : trendSecondaryPrefix}
                  {points[hoveredTrendIndex].value.toLocaleString()}
                  {activeTrendTab === "primary"
                    ? trendPrimarySuffix
                    : trendSecondarySuffix}
                </p>
              </div>
            )}

            <svg
              className="w-full h-full overflow-visible"
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid Lines */}
              <line
                x1={paddingX}
                y1={paddingY}
                x2={chartWidth - paddingX}
                y2={paddingY}
                stroke="currentColor"
                className="text-slate-100 dark:text-neutral-800/60"
                strokeDasharray="3 3"
              />
              <line
                x1={paddingX}
                y1={chartHeight / 2}
                x2={chartWidth - paddingX}
                y2={chartHeight / 2}
                stroke="currentColor"
                className="text-slate-100 dark:text-neutral-800/60"
                strokeDasharray="3 3"
              />
              <line
                x1={paddingX}
                y1={chartHeight - paddingY}
                x2={chartWidth - paddingX}
                y2={chartHeight - paddingY}
                stroke="currentColor"
                className="text-slate-100 dark:text-neutral-800/60"
              />

              {/* Area Under Curve */}
              {areaPath && (
                <path
                  d={areaPath}
                  fill="url(#areaGradient)"
                  className="transition-all duration-500 ease-in-out"
                />
              )}

              {/* Main Line */}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="transition-all duration-500 ease-in-out"
                />
              )}

              {/* Interaction Vertices / Dots */}
              {points.map((p, i) => (
                <g key={i} className="cursor-pointer">
                  {/* Vertical Hover Reference Bar */}
                  {hoveredTrendIndex === i && (
                    <line
                      x1={p.x}
                      y1={paddingY}
                      x2={p.x}
                      y2={chartHeight - paddingY}
                      stroke="#818cf8"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  )}
                  {/* Trigger Circle */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r={hoveredTrendIndex === i ? 6 : 4}
                    fill={hoveredTrendIndex === i ? "#4f46e5" : "#6366f1"}
                    stroke="white"
                    strokeWidth="2"
                    className="transition-all duration-150"
                  />
                  {/* Invisible broad mouse trigger element */}
                  <rect
                    x={p.x - 20}
                    y={paddingY}
                    width={40}
                    height={chartHeight - paddingY * 2}
                    fill="transparent"
                    onMouseEnter={() => setHoveredTrendIndex(i)}
                    onMouseLeave={() => setHoveredTrendIndex(null)}
                  />
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* X-Axis labels */}
        <div className="flex justify-between px-10 text-[11px] font-medium text-slate-450 dark:text-neutral-400 mt-2">
          {mainTrendData.map((d, i) => (
            <span
              key={i}
              className={
                hoveredTrendIndex === i
                  ? "text-indigo-600 dark:text-indigo-400 font-bold"
                  : ""
              }
            >
              {d.label}
            </span>
          ))}
        </div>
      </div>

      {/* 2. Composition Donut Chart */}
      <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-800 dark:text-neutral-50 tracking-tight">
            Allocation Composition
          </h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mb-4">
            Percentage allocation by category
          </p>

          <div className="flex items-center justify-center relative py-2">
            {/* Beautiful Custom Donut Chart SVG */}
            <svg width="160" height="160" className="transform -rotate-90">
              {donutSlices.map((slice, i) => (
                <path
                  key={slice.label}
                  d={slice.d}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={hoveredDonutIndex === i ? "16" : "12"}
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredDonutIndex(i)}
                  onMouseLeave={() => setHoveredDonutIndex(null)}
                />
              ))}
            </svg>

            {/* Inner text for donut hole */}
            <div className="absolute flex flex-col items-center justify-center">
              {hoveredDonutIndex !== null ? (
                <>
                  <span className="text-[10px] uppercase font-bold text-slate-450 dark:text-neutral-550 truncate max-w-[80px]">
                    {compositionData[hoveredDonutIndex].label}
                  </span>
                  <span className="text-lg font-extrabold text-slate-800 dark:text-neutral-100">
                    {donutSlices[hoveredDonutIndex].percentage}%
                  </span>
                </>
              ) : (
                <>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-slate-400 dark:text-neutral-500">
                    Total
                  </span>
                  <span className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
                    100%
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 gap-2 mt-4 pt-2 border-t border-slate-100 dark:border-neutral-800/70">
          {donutSlices.map((slice, i) => (
            <div
              key={slice.label}
              className={`flex items-center gap-1.5 p-1 rounded-md transition-all ${
                hoveredDonutIndex === i
                  ? "bg-slate-50 dark:bg-neutral-800/50 scale-102"
                  : ""
              }`}
              onMouseEnter={() => setHoveredDonutIndex(i)}
              onMouseLeave={() => setHoveredDonutIndex(null)}
            >
              <div
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: slice.color }}
              ></div>
              <span className="text-[10px] font-semibold text-slate-650 dark:text-neutral-350 truncate flex-1">
                {slice.label}
              </span>
              <span className="text-[10.5px] font-extrabold text-slate-700 dark:text-neutral-100">
                {slice.percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Horizontal Bar Chart (Category Breakdown) */}
      <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-2xl p-6 shadow-xs xl:col-span-3">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-neutral-50 tracking-tight">
              Category Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Top revenue/spending segments
            </p>
          </div>
          <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md">
            Direct Revenue
          </span>
        </div>

        <div className="space-y-3.5">
          {categoryData.map((item, idx) => {
            const maxVal = Math.max(...categoryData.map((d) => d.value));
            const widthPercentage = (item.value / maxVal) * 100;

            return (
              <div
                key={item.label}
                className="space-y-1"
                onMouseEnter={() => setHoveredCategoryIndex(idx)}
                onMouseLeave={() => setHoveredCategoryIndex(null)}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700 dark:text-neutral-300 flex items-center gap-2">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-indigo-500"
                      style={{
                        backgroundColor:
                          item.color === "indigo"
                            ? "#4f46e5"
                            : item.color === "blue"
                              ? "#3b82f6"
                              : item.color === "teal"
                                ? "#14b8a6"
                                : item.color === "cyan"
                                  ? "#06b6d4"
                                  : item.color === "purple"
                                    ? "#a855f7"
                                    : "#ec4899",
                      }}
                    ></span>
                    {item.label}
                  </span>
                  <span className="text-slate-800 dark:text-neutral-100 font-extrabold font-mono">
                    ${item.value.toLocaleString()}
                  </span>
                </div>

                {/* Visual bar container */}
                <div className="h-2.5 w-full bg-slate-100 dark:bg-neutral-800 rounded-lg overflow-hidden relative">
                  <div
                    className="h-full rounded-lg transition-all duration-1000 ease-out"
                    style={{
                      width: `${widthPercentage}%`,
                      backgroundColor:
                        item.color === "indigo"
                          ? "#6366f1"
                          : item.color === "blue"
                            ? "#3b82f6"
                            : item.color === "teal"
                              ? "#10b981"
                              : item.color === "cyan"
                                ? "#06b6d4"
                                : item.color === "purple"
                                  ? "#8b5cf6"
                                  : "#ec4899",
                      opacity:
                        hoveredCategoryIndex === null ||
                        hoveredCategoryIndex === idx
                          ? 1
                          : 0.65,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
