"use client";
import { Sparkles } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { openCopilot } from "../../store/uiSlice";

export default function CopilotToggleButton() {
  const dispatch = useAppDispatch();
  const copilotOpen = useAppSelector((state) => state.ui.copilotOpen);

  if (copilotOpen) return null;

  return (
    <button
      onClick={() => dispatch(openCopilot())}
      className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer animate-fade-in"
    >
      <Sparkles size={13} className="animate-pulse" />
      <span>Copilot Chat</span>
    </button>
  );
}
