"use client";

import { AlertCircle, SettingsIcon, ShieldCheck } from "lucide-react";
import { useState } from "react";

const SettingPage = () => {
  const [copiedKey, setCopiedKey] = useState<boolean>(false);
  const handleCopySecretHint = () => {
    navigator.clipboard.writeText("GEMINI_API_KEY");
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };
  return (
    <div className="space-y-6 max-w-2xl mx-auto animate-fade-in select-none">
      {/* API Security Checklist Card */}
      <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 p-6 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 shrink-0">
            <ShieldCheck size={20} />
          </div>
          <div>
            <h4 className="text-sm font-black text-slate-800 dark:text-neutral-100">
              API Key & Core Connection
            </h4>
            <p className="text-xs text-slate-400 dark:text-neutral-500 mt-0.5">
              Learn how secrets and API calls are secured server-side
            </p>
          </div>
        </div>

        <div className="text-xs text-slate-600 dark:text-neutral-400 leading-relaxed space-y-2 pt-2">
          <p>
            <strong>Secure Proxy Execution:</strong> AI Studio enforces
            full-stack security. Your raw Gemini API key is never exposed to
            public frontend requests in the browser.
          </p>
          <p>
            All natural language processing resolves through server-side
            endpoints on{" "}
            <code className="px-1.5 py-0.5 bg-slate-100 dark:bg-neutral-800 rounded font-mono text-[10.5px]">
              /api/chat
            </code>{" "}
            using the high-performance, modern{" "}
            <code className="font-mono text-indigo-500 dark:text-indigo-400 text-[10px]">
              @google/genai
            </code>{" "}
            SDK.
          </p>
        </div>

        {/* Secret Key Trigger Assistant */}
        <div className="p-4 bg-slate-50 dark:bg-neutral-800 rounded-xl border border-slate-200 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="space-y-0.5 text-center sm:text-left">
            <span className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase">
              ENVIRONMENT KEY NAME
            </span>
            <p className="text-xs font-mono font-bold text-slate-700 dark:text-neutral-200">
              GEMINI_API_KEY
            </p>
          </div>

          <button
            onClick={handleCopySecretHint}
            className="px-3 py-1.5 bg-white hover:bg-slate-100 dark:bg-neutral-800 dark:hover:bg-neutral-700/80 rounded-lg text-xs font-bold transition-all border border-slate-200 dark:border-neutral-700 cursor-pointer text-slate-700 dark:text-neutral-200"
          >
            {copiedKey ? "✓ Copied Name" : "Copy Key Name"}
          </button>
        </div>

        <div className="flex items-center gap-2 p-3 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-xl text-xs text-indigo-750 dark:text-indigo-400">
          <AlertCircle size={14} className="shrink-0" />
          <span>
            Configure this variable under the **Secrets panel** inside AI Studio
            settings to enable Gemini model replies.
          </span>
        </div>
      </div>

      {/* App Status & Specs */}
      <div className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 p-6 rounded-2xl shadow-xs space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/25 text-indigo-600 shrink-0">
            <SettingsIcon size={20} />
          </div>
          <div>
            <h4 className="text-sm font-black text-slate-800 dark:text-neutral-100">
              Application Parameters
            </h4>
            <p className="text-xs text-slate-400 dark:text-neutral-500 mt-0.5">
              Version logs and systems environment state
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-slate-50 dark:bg-neutral-800 rounded-xl">
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              Framework Target
            </span>
            <p className="font-extrabold mt-0.5 dark:text-white">
              React 19 + Vite 6
            </p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-neutral-800 rounded-xl">
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              Styling Engine
            </span>
            <p className="font-extrabold mt-0.5 dark:text-white">
              Tailwind CSS 4.0
            </p>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-neutral-800 rounded-xl col-span-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              Active LLM
            </span>
            <p className="font-extrabold mt-0.5 text-indigo-650 dark:text-indigo-400">
              gemini-3.5-flash (Standard Core)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingPage;
