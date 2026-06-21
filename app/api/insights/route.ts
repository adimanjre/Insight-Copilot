import { generateObject } from "ai";
import { z } from "zod";
import { getModel } from "../../lib/ai";

const InsightSchema = z.object({
  insights: z
    .array(
      z.object({
        title: z
          .string()
          .describe("Short descriptive title, 4-7 words"),
        description: z
          .string()
          .describe(
            "Specific 1-2 sentence finding. Reference actual numbers from the data where possible.",
          ),
        impactLevel: z
          .enum(["high", "medium", "low", "positive"])
          .describe(
            "high = urgent problem, medium = notable risk/opportunity, low = minor finding, positive = a win worth noting",
          ),
        query: z
          .string()
          .describe(
            "A precise follow-up question the user can ask the AI copilot to explore this insight further",
          ),
      }),
    )
    .min(2)
    .max(5),
});

export async function POST(req: Request) {
  const provider = process.env.AI_PROVIDER ?? "openai";
  const apiKey =
    provider === "google"
      ? process.env.GOOGLE_GENERATIVE_AI_API_KEY
      : process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return Response.json(
      {
        error: `No API key found. Add ${provider === "google" ? "GOOGLE_GENERATIVE_AI_API_KEY" : "OPENAI_API_KEY"} to .env.local.`,
      },
      { status: 503 },
    );
  }

  try {
    const body = await req.json();

    const { object } = await generateObject({
      model: getModel(),
      schema: InsightSchema,
      system:
        "You are an expert data analyst. Analyse the provided dataset summary and return concrete, specific insights visible in the data. Reference actual numbers. Each insight should reveal something non-obvious or actionable.",
      prompt: buildPrompt(body),
    });

    return Response.json(object);
  } catch (err) {
    const message = err instanceof Error ? err.message : "LLM call failed";
    return Response.json({ error: message }, { status: 500 });
  }
}

interface PromptPayload {
  datasetName: string;
  recordCount: number;
  headers: string[];
  columnTypes: string[];
  kpiCards: { title: string; value: string | number; changeValue: number }[];
  categoryData: { label: string; value: number }[];
  mainTrendData: { label: string; value: number; secondaryValue?: number }[];
  sampleRows: string[][];
}

function buildPrompt({
  datasetName,
  recordCount,
  headers,
  columnTypes,
  kpiCards,
  categoryData,
  mainTrendData,
  sampleRows,
}: PromptPayload): string {
  const lines: string[] = [
    `Dataset: "${datasetName}"`,
    `Total records: ${recordCount}`,
    "",
    "Columns:",
    ...headers.map((h, i) => `  ${h} (${columnTypes[i] ?? "text"})`),
    "",
  ];

  if (kpiCards?.length) {
    lines.push("KPI Metrics:");
    kpiCards.forEach((c) => {
      const change = c.changeValue >= 0 ? `+${c.changeValue}` : String(c.changeValue);
      lines.push(`  ${c.title}: ${c.value} (${change}% change)`);
    });
    lines.push("");
  }

  if (categoryData?.length) {
    lines.push("Top Categories:");
    categoryData
      .slice(0, 6)
      .forEach((c) => lines.push(`  ${c.label}: ${c.value}`));
    lines.push("");
  }

  if (mainTrendData?.length) {
    lines.push("Trend Data:");
    mainTrendData.slice(0, 12).forEach((p) => {
      const sec = p.secondaryValue != null ? `, secondary: ${p.secondaryValue}` : "";
      lines.push(`  ${p.label}: ${p.value}${sec}`);
    });
    lines.push("");
  }

  if (sampleRows?.length) {
    lines.push("Sample Records (first 5):");
    sampleRows.slice(0, 5).forEach((row) => lines.push(`  ${row.join(" | ")}`));
  }

  return lines.join("\n");
}
