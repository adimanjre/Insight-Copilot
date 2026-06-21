import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { DatasetType, DashboardData } from "../types";

export interface CustomDataset {
  id: string;
  name: string;
  data: DashboardData;
}

interface UIState {
  darkMode: boolean;
  copilotOpen: boolean;
  activeDataset: DatasetType | null;
  customDatasets: CustomDataset[];
}

const initialState: UIState = {
  darkMode: false,
  copilotOpen: true,
  activeDataset: null,
  customDatasets: [],
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
    },
    setDarkMode: (state, action: PayloadAction<boolean>) => {
      state.darkMode = action.payload;
    },
    openCopilot: (state) => {
      state.copilotOpen = true;
    },
    closeCopilot: (state) => {
      state.copilotOpen = false;
    },
    setActiveDataset: (state, action: PayloadAction<DatasetType | null>) => {
      state.activeDataset = action.payload;
    },
    setCustomDatasets: (state, action: PayloadAction<CustomDataset[]>) => {
      state.customDatasets = action.payload;
    },
    addCustomDataset: (state, action: PayloadAction<CustomDataset>) => {
      state.customDatasets.push(action.payload);
    },
    removeCustomDataset: (state, action: PayloadAction<string>) => {
      state.customDatasets = state.customDatasets.filter(
        (ds) => ds.id !== action.payload,
      );
    },
  },
});

export const {
  toggleDarkMode,
  setDarkMode,
  openCopilot,
  closeCopilot,
  setActiveDataset,
  setCustomDatasets,
  addCustomDataset,
  removeCustomDataset,
} = uiSlice.actions;

export default uiSlice.reducer;
