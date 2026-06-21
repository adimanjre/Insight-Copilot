import { InsightCardProps } from "@/app/types";
import { ArrowRight } from "lucide-react";

export function InsightCard({ insight, onAskCopilot }: InsightCardProps) {
  return (
    <div className="bg-white dark:bg-neutral-900 p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-3xs flex flex-col sm:flex-row sm:items-start justify-between gap-4 group hover:border-slate-300 dark:hover:border-neutral-700 transition-all duration-300">
      <div className="space-y-2 flex-1">
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 text-[9.5px] font-extrabold rounded-md ${insight.impactColor}`}
          >
            {insight.impact}
          </span>

          <h5 className="text-sm font-black text-slate-800 dark:text-neutral-100 tracking-tight">
            {insight.title}
          </h5>
        </div>

        <p className="text-xs text-slate-500 dark:text-neutral-400 leading-relaxed font-medium">
          {insight.description}
        </p>
      </div>

      <button
        onClick={() => onAskCopilot(insight.query)}
        className="self-end sm:self-center px-4 py-2.5 bg-slate-50 hover:bg-indigo-600 dark:bg-neutral-800 dark:hover:bg-indigo-600 dark:hover:text-white hover:text-white rounded-xl text-xs font-bold transition-all border border-slate-200 dark:border-neutral-800 flex items-center gap-1.5 shrink-0 cursor-pointer group-hover:shadow-sm"
      >
        <span>Ask Copilot</span>

        <ArrowRight
          size={13}
          className="transition-transform group-hover:translate-x-1"
        />
      </button>
    </div>
  );
}
