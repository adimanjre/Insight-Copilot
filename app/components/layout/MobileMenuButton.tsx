"use client";
import React from "react";
import { Menu } from "lucide-react";
import { useAppDispatch } from "../../store/hooks";
import { toggleSidebar } from "../../store/uiSlice";

export default function MobileMenuButton() {
  const dispatch = useAppDispatch();
  return (
    <button
      onClick={() => dispatch(toggleSidebar())}
      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-neutral-800 focus:outline-hidden md:hidden cursor-pointer"
      title="Toggle Sidebar"
      aria-label="Toggle Sidebar"
    >
      <Menu size={18} />
    </button>
  );
}
