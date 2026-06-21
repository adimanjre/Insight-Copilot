import { streamText } from "ai";
import { getModel } from "../../lib/ai";

const MAX_HISTORY = 10;

export async function POST(req: Request) {
  const provider = process.env.AI_PROVIDER ?? "openai";
  const apiKey =
    provider === "google"
      ? process.env.GOOGLE_GENERATIVE_AI_API_KEY
      : process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return Response.json(
      {
        error: `No API key configured. Add ${
          provider === "google"
            ? "GOOGLE_GENERATIVE_AI_API_KEY"
            : "OPENAI_API_KEY"
        } to .env.local.`,
      },
      { status: 503 },
    );
  }

  try {
    const { messages, datasetContext } = await req.json();

    // Cost optimisation: cap history sent to the model
    const recent = (
      messages as { role: "user" | "assistant"; content: string }[]
    ).slice(-MAX_HISTORY);

    const result = streamText({
      model: getModel(),
      system: `You are an expert data analytics AI copilot. Answer questions about the user's uploaded dataset specifically and concisely. Reference actual values from the context when possible. Use markdown: **bold** for key numbers, bullet points for lists, \`backticks\` for column names or formulas.

Dataset context:
${datasetContext ?? "No dataset loaded."}`,
      messages: recent,
    });

    return result.toTextStreamResponse();
  } catch (err) {
    const message = err instanceof Error ? err.message : "LLM call failed";
    return Response.json({ error: message }, { status: 500 });
  }
}
