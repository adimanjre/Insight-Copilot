"use client";
import React, { useEffect, useState } from "react";
import {
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { KPICard as KPICardType } from "../../types";

interface KPICardsProps {
  cards: KPICardType[];
  isLoading?: boolean;
}

export default function KPICards({ cards, isLoading = false }: KPICardsProps) {
  const [animatedCards, setAnimatedCards] = useState<boolean>(false);

  useEffect(() => {
    // Trigger entrance animation for numbers and sparklines
    const t = setTimeout(() => setAnimatedCards(true), 50);
    return () => clearTimeout(t);
  }, [cards]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white dark:bg-neutral-900 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 shadow-xs animate-pulse"
          >
            <div className="h-3.5 bg-neutral-200 dark:bg-neutral-800 rounded w-24 mb-2"></div>
            <div className="flex items-end justify-between mb-3">
              <div className="h-7 bg-neutral-200 dark:bg-neutral-800 rounded w-28"></div>
              <div className="h-5 bg-neutral-200 dark:bg-neutral-800 rounded w-14"></div>
            </div>
            <div className="h-8 bg-neutral-100 dark:bg-neutral-800/50 rounded w-full"></div>
          </div>
        ))}
      </div>
    );
  }

  // Draw smooth SVG sparkline path
  const getSparklinePath = (data: number[], width: number, height: number) => {
    if (!data || data.length < 2) return "";
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min === 0 ? 1 : max - min;

    return data
      .map((val, i) => {
        const x = (i / (data.length - 1)) * width;
        // Invert Y so max value is at top
        const y = height - ((val - min) / range) * (height - 4) - 2;
        return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 select-none">
      {cards.map((card, idx) => {
        const isPercentage = card.unitSuffix === "%";
        const isCurrency = card.unitPrefix === "$";

        // Custom semantics logic:
        // Churn Rate drop is GOOD (+ -ve percentage/improvement)
        // Spend Reduction is GOOD (+ -ve spend percentage)
        const isNegativeGood =
          card.title.toLowerCase().includes("churn") ||
          card.title.toLowerCase().includes("spend");
        const isPositive = card.changeValue > 0;
        const trendDirection =
          card.changeValue === 0 ? "neutral" : isPositive ? "up" : "down";

        let trendColor =
          "bg-slate-100 text-slate-600 dark:bg-neutral-800 dark:text-neutral-400";
        if (trendDirection === "up") {
          trendColor = isNegativeGood
            ? "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400"
            : "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400";
        } else if (trendDirection === "down") {
          trendColor = isNegativeGood
            ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400"
            : "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400";
        }

        const isAbsoluteDelta = card.changeValue === 0;

        return (
          <div
            key={card.title}
            className="group bg-white dark:bg-neutral-900 p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 hover:border-slate-300 dark:hover:border-neutral-700 transition-all duration-300 shadow-xs flex flex-col justify-between hover:shadow-sm"
            style={{ animationDelay: `${idx * 80}ms` }}
          >
            <div>
              <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400 mb-1.5 uppercase tracking-wider">
                {card.title}
              </p>

              <div className="flex flex-wrap items-baseline justify-between gap-1.5 min-w-0">
                <h4 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-neutral-50 tracking-tight transition-all truncate flex-1 min-w-[120px]">
                  {card.unitPrefix}
                  {card.value}
                  {card.unitSuffix}
                </h4>

                {!isAbsoluteDelta && (
                  <span
                    className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold shrink-0 ${trendColor}`}
                  >
                    {trendDirection === "up" ? "+" : ""}
                    {card.changeValue}%
                    {trendDirection === "up" && (
                      <ArrowUpRight size={11} className="shrink-0" />
                    )}
                    {trendDirection === "down" && (
                      <ArrowDownRight size={11} className="shrink-0" />
                    )}
                  </span>
                )}
                {isAbsoluteDelta && (
                  <span
                    className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold shrink-0 ${trendColor}`}
                  >
                    <Minus size={11} className="shrink-0" /> Stable
                  </span>
                )}
              </div>
            </div>

            {/* Sparkline Visualisation */}
            <div className="mt-4 pt-1.5 h-10 w-full flex items-end">
              {card.sparklineData && card.sparklineData.length > 0 ? (
                <div className="relative w-full h-full">
                  <svg
                    className="w-full h-full overflow-visible"
                    viewBox="0 0 160 40"
                    preserveAspectRatio="none"
                  >
                    <path
                      d={getSparklinePath(card.sparklineData, 160, 40)}
                      fill="none"
                      stroke={
                        isAbsoluteDelta
                          ? "#cbd5e1"
                          : trendDirection === "up"
                            ? isNegativeGood
                              ? "#f43f5e"
                              : "#10b981"
                            : isNegativeGood
                              ? "#10b981"
                              : "#f43f5e"
                      }
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="transition-all duration-1000 ease-out"
                      style={{
                        strokeDasharray: animatedCards ? "1000" : "1000",
                        strokeDashoffset: animatedCards ? "0" : "1000",
                      }}
                    />
                  </svg>
                </div>
              ) : (
                <div className="text-[10px] text-zinc-400 dark:text-zinc-650 w-full text-center border border-dashed border-zinc-200 dark:border-zinc-800 rounded py-1.5">
                  No historic records
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
