import { Sparkles } from "lucide-react";
import InsightCardView from "./InsightCardView";

const saasInsights = [
  {
    title: "Elevated Trial Churn",
    description:
      "Our user cohorts starting June 15 have registered a standard +15.2% trial drop-off. Prompting direct in-app walkthroughs could recover up to $1,500 of annual recurring revenue.",
    impact: "High Impact",
    impactColor:
      "text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/20",
    query: "Why is trial churn rate elevated and how can we mitigate it?",
  },
  {
    title: "Enterprise Revenue Margin",
    description:
      "Enterprise tier seats take up only 10% of total customer counts but generate average contracts worth $10,200. Direct enterprise outbound campaigns offer peak CAC returns.",
    impact: "Medium Impact",
    impactColor:
      "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20",
    query:
      "Analyze SaaS ARPU revenue contribution streams for enterprise accounts.",
  },
  {
    title: "Scale Plan Adoption",
    description:
      "The Scale Plan adoption metrics spiked 18.5% over May. This serves as the primary driver behind the overall ARPU climb to $35.28.",
    impact: "Performance Gain",
    impactColor:
      "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20",
    query: "What drove the scale plan MRR growth this month?",
  },
];
const page = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl relative overflow-hidden select-none min-h-[160px] flex flex-col justify-between">
        <div className="absolute right-0 bottom-0 opacity-15 translate-x-12 translate-y-12">
          <Sparkles size={200} className="text-indigo-400" />
        </div>

        <div className="space-y-2">
          <span className="px-2.5 py-0.5 bg-indigo-950/60 text-indigo-400 text-[10px] font-extrabold tracking-widest rounded-lg uppercase border border-indigo-900/40">
            Insight AI Radar
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            Smart Insights Report
          </h3>
          <p className="text-xs text-slate-400 max-w-lg leading-relaxed font-semibold">
            Real-time anomalous metric deviations and proactive savings
            strategies extracted instantly from your{" "}
            <span className="text-indigo-300 font-bold">SaaS Enterprise</span>{" "}
            dataset.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <h4 className="text-xs font-extrabold text-slate-400 dark:text-neutral-500 uppercase tracking-widest">
          CURATED RECOMMENDATIONS
        </h4>

        <InsightCardView saasInsights={saasInsights} />
      </div>
    </div>
  );
};

export default page;
