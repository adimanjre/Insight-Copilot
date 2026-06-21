import { Database, Menu } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex bg-slate-50 dark:bg-neutral-950 min-h-screen text-slate-900 dark:text-neutral-100 transition-colors duration-200">
      {/* 1. Collapsible Sidebar Left */}
      <Sidebar />

      {/* Mobile Sidebar backdrop slider */}

      {/* 2. Main content container */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen relative">
        {/* Floating Hamburger / Mobile controls / Toggle Header */}
        <header className="h-16 border-b border-slate-200/80 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 sticky top-0 z-30 flex items-center justify-between px-6 sm:px-8 select-none backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-neutral-800 focus:outline-hidden md:hidden">
              <Menu size={18} />
            </button>
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-neutral-50 tracking-tight"></h2>
              <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-semibold uppercase tracking-wider">
                Active View •
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Active Database Tag */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100/80 dark:bg-neutral-800/80 rounded-xl text-xs font-semibold text-slate-600 dark:text-neutral-300">
              <Database size={13} className="text-indigo-500" />
            </div>

            {/* AI Copilot Toggle Button if closed */}
          </div>
        </header>

        {/* Core Pages Routing */}
        <div className="p-6 sm:p-8 space-y-6 flex-1">{children}</div>
      </main>
    </div>
  );
}
