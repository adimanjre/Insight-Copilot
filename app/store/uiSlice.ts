import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { DatasetType, DashboardData, ChatSession } from "../types";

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
  chatSessions: ChatSession[];
  currentChatId: string | null;
  chatQuery: string;
  sidebarCollapsed: boolean;
}

const initialState: UIState = {
  darkMode: false,
  copilotOpen: true,
  activeDataset: null,
  customDatasets: [],
  chatSessions: [],
  currentChatId: null,
  chatQuery: "",
  sidebarCollapsed: false,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
    },
    toggleSidebar: (state) => {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.sidebarCollapsed = action.payload;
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
    setChatquery: (state, action: PayloadAction<string>) => {
      state.chatQuery = action.payload;
    },
    setChatSessions: (
      state,
      action: PayloadAction<
        ChatSession[] | ((prev: ChatSession[]) => ChatSession[])
      >,
    ) => {
      if (typeof action.payload === "function") {
        state.chatSessions = action.payload(state.chatSessions);
      } else {
        state.chatSessions = action.payload;
      }
    },
    setChatId: (state, action: PayloadAction<string | null>) => {
      state.currentChatId = action.payload;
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
  setChatSessions,
  setChatId,
  setChatquery,
  toggleSidebar,
  setSidebarCollapsed,
} = uiSlice.actions;

export default uiSlice.reducer;
