import { Menu } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import AICopilot from "../components/ui/AICopilot";
import CopilotToggleButton from "../components/layout/CopilotToggleButton";
import { HeaderTitle, DatasetBadge } from "../components/layout/HeaderMeta";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex bg-slate-50 dark:bg-neutral-950 min-h-screen text-slate-900 dark:text-neutral-100 transition-colors duration-200">
      {/* 1. Collapsible Sidebar */}
      <Sidebar />

      {/* 2. Main content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto h-screen relative">
        <header className="h-16 border-b border-slate-200/80 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 sticky top-0 z-30 flex items-center justify-between px-6 sm:px-8 select-none backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-neutral-800 focus:outline-hidden md:hidden">
              <Menu size={18} />
            </button>
            <HeaderTitle />
          </div>

          <div className="flex items-center gap-3">
            <DatasetBadge />
            <CopilotToggleButton />
          </div>
        </header>

        <div className="p-6 sm:p-8 space-y-6 flex-1">{children}</div>
      </main>

      {/* 3. AI Copilot panel */}
      <AICopilot />
    </div>
  );
}
