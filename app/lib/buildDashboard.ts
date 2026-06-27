import { DashboardData, TransactionRecord } from "../types";

function autoMapColumns(
  headers: string[],
  types: ("number" | "date" | "text/category")[],
) {
  const lower = headers.map((h) => h.toLowerCase());

  const find = (keywords: string[], fallbackType?: string) => {
    const byName = lower.findIndex((h) => keywords.some((k) => h.includes(k)));
    if (byName >= 0) return byName;
    if (fallbackType) return types.findIndex((t) => t === fallbackType);
    return -1;
  };

  const nameCol = find(
    ["name", "title", "desc", "merchant", "customer", "item"],
    "text/category",
  );
  const textCols = types
    .map((t, i) => (t === "text/category" ? i : -1))
    .filter((i) => i >= 0);
  const categoryCol = find(
    ["category", "plan", "dept", "group", "tag", "type"],
    "text/category",
  );
  const amountCol = find(
    ["amount", "value", "price", "cost", "revenue", "sum", "total"],
    "number",
  );
  const statusCol = find(
    ["status", "state", "stage", "result"],
    "text/category",
  );
  const dateCol = find(["date", "time", "created", "posted", "at"], "date");

  // Fallback: assign unused text columns in order
  const usedText = new Set(
    [nameCol, categoryCol, statusCol].filter((i) => i >= 0),
  );
  const unusedText = textCols.filter((i) => !usedText.has(i));

  return {
    nameCol: nameCol >= 0 ? nameCol : (unusedText[0] ?? 0),
    categoryCol:
      categoryCol >= 0 ? categoryCol : (unusedText[1] ?? unusedText[0] ?? 1),
    amountCol: amountCol >= 0 ? amountCol : -1,
    statusCol:
      statusCol >= 0 ? statusCol : (unusedText[2] ?? unusedText[1] ?? -1),
    dateCol,
  };
}

export function buildDashboardData(
  name: string,
  headers: string[],
  rows: string[][],
  columnTypes: ("number" | "date" | "text/category")[],
): DashboardData {
  const { nameCol, categoryCol, amountCol, statusCol, dateCol } =
    autoMapColumns(headers, columnTypes);

  const today = new Date().toISOString().split("T")[0];

  const transactions: TransactionRecord[] = rows.map((row, i) => {
    const rawAmt = amountCol >= 0 ? (row[amountCol] ?? "") : "";
    const amt = parseFloat(rawAmt.replace(/[^\d.-]/g, ""));
    const dateStr = dateCol >= 0 ? (row[dateCol] ?? today) : today;
    return {
      id: `${name.replace(/\s+/g, "-").toLowerCase()}-${i}`,
      name: row[nameCol] ?? `Item ${i + 1}`,
      categoryOrPlan: row[categoryCol] ?? "Uncategorized",
      amount: isNaN(amt) ? 0 : amt,
      statusOrType:
        statusCol >= 0 ? (row[statusCol] ?? "Completed") : "Completed",
      date: dateStr,
      timestamp: Date.parse(dateStr) || 0,
    };
  });

  const sorted = [...transactions].sort((a, b) => a.timestamp - b.timestamp);
  const total = sorted.reduce((s, t) => s + (t.amount as number), 0);
  const avg = sorted.length ? total / sorted.length : 0;
  const half = Math.ceil(sorted.length / 2);
  const firstSum = sorted
    .slice(0, half)
    .reduce((s, t) => s + (t.amount as number), 0);
  const secondSum = sorted
    .slice(half)
    .reduce((s, t) => s + (t.amount as number), 0);
  const growth = firstSum ? ((secondSum - firstSum) / firstSum) * 100 : 0;

  const chunk = (arr: TransactionRecord[], n: number) =>
    Array.from({ length: n }, (_, i) =>
      arr.slice(
        Math.floor((i * arr.length) / n),
        Math.floor(((i + 1) * arr.length) / n),
      ),
    );

  const chunks6 = chunk(sorted, 6);
  const sparkline = chunks6.map((c) =>
    c.reduce((s, t) => s + (t.amount as number), 0),
  );

  const trendData = chunks6.map((c, i) => {
    let label = `P${i + 1}`;
    if (c.length) {
      try {
        const d = new Date(c[Math.floor(c.length / 2)].date);
        if (!isNaN(d.getTime()))
          label = d.toLocaleDateString(undefined, {
            month: "short",
            year: "2-digit",
          });
      } catch {}
    }
    return {
      label,
      value: Math.round(c.reduce((s, t) => s + (t.amount as number), 0)),
      secondaryValue: c.length,
    };
  });

  const catMap: Record<string, number> = {};
  sorted.forEach((t) => {
    catMap[t.categoryOrPlan] =
      (catMap[t.categoryOrPlan] ?? 0) + (t.amount as number);
  });
  const palette = ["indigo", "blue", "teal", "cyan", "purple", "pink"];
  const categoryData = Object.entries(catMap)
    .map(([label, value], i) => ({
      label,
      value: Math.round(value),
      color: palette[i % palette.length],
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);

  const statusMap: Record<string, number> = {};
  sorted.forEach((t) => {
    statusMap[t.statusOrType] = (statusMap[t.statusOrType] ?? 0) + 1;
  });
  const hexPalette = [
    "#6366f1",
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#06b6d4",
    "#ec4899",
  ];
  const totalCount = sorted.length || 1;
  const compositionData = Object.entries(statusMap)
    .map(([label, count], i) => ({
      label,
      value: Math.round((count / totalCount) * 100),
      color: hexPalette[i % hexPalette.length],
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 4);

  const compSum = compositionData.reduce((s, x) => s + x.value, 0);
  if (compositionData.length && compSum !== 100)
    compositionData[0].value += 100 - compSum;

  return {
    kpiCards: [
      {
        title: "Aggregate Value",
        value: total.toLocaleString(undefined, { maximumFractionDigits: 0 }),
        changeValue: +growth.toFixed(1),
        sparklineData: sparkline,
        unitPrefix: "$",
      },
      {
        title: "Record Count",
        value: sorted.length.toString(),
        changeValue: 0,
        sparklineData: sparkline.map((_, i) => i + 1),
      },
      {
        title: "Average Value",
        value: avg.toLocaleString(undefined, { maximumFractionDigits: 2 }),
        changeValue: +(growth * 0.4).toFixed(1),
        sparklineData: sparkline.map(
          (v) => +(v / (sorted.length / 6 || 1)).toFixed(2),
        ),
        unitPrefix: "$",
      },
      {
        title: "Categories",
        value: String(categoryData.length),
        changeValue: 0,
        sparklineData: Array(6).fill(categoryData.length),
      },
    ],
    mainTrendData: trendData,
    categoryData,
    compositionData,
    transactions: sorted,
    rawHeaders: headers,
    columnTypes,
  };
}
