"use client";
import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { setDarkMode } from "../store/uiSlice";

const STORAGE_KEY = "insight_theme";

export default function ThemeApplier() {
  const dispatch = useAppDispatch();
  const darkMode = useAppSelector((state) => state.ui.darkMode);

  // Hydrate Redux from localStorage on first mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      dispatch(setDarkMode(saved === "dark"));
    }
  }, [dispatch]);

  // Keep HTML class and localStorage in sync with Redux state
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    localStorage.setItem(STORAGE_KEY, darkMode ? "dark" : "light");
  }, [darkMode]);

  return null;
}
