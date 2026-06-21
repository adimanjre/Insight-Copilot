export type DatasetType = string;

export interface KPICard {
  title: string;
  value: string | number;
  changeValue: number; // e.g., 12.5 (representing 12.5%)
  sparklineData: number[];
  unitPrefix?: string;
  unitSuffix?: string;
}

export interface MetricPoint {
  label: string; // e.g., "Jan", "Feb"
  value: number;
  secondaryValue?: number; // For double trends e.g. Expenses vs Income or MRR vs LTV
}

export interface DirectDataPoint {
  label: string;
  value: number;
  color?: string;
}

export interface TransactionRecord {
  id: string;
  name: string;
  categoryOrPlan: string;
  amount: number | string;
  statusOrType: string; // e.g. "Paid", "Pending", "Failed" or "Income", "Expense"
  date: string;
  timestamp: number;
}

export interface DashboardData {
  kpiCards: KPICard[];
  mainTrendData: MetricPoint[];
  categoryData: DirectDataPoint[];
  compositionData: DirectDataPoint[];
  transactions: TransactionRecord[];
  rawHeaders?: string[];
  rawRows?: string[][];
  columnTypes?: ("number" | "date" | "text/category")[];
}

// AI Copilot response interface
export interface AIChatChart {
  type: "line" | "bar" | "donut";
  title: string;
  data: { label: string; value: number }[];
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  chart?: AIChatChart;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  datasetId: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface InsightItem {
  title: string;
  description: string;
  impact: string;
  impactColor: string;
  query: string;
}

export interface InsightCardProps {
  insight: InsightItem;
  onAskCopilot: (query: string) => void;
}
