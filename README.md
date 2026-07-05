# InsightCopilot

> **AI-powered CSV analytics dashboard** — upload any dataset, instantly get an interactive dashboard, AI-generated narrative insights, and a conversational copilot that answers questions about your data.

Built as a portfolio project demonstrating modern full-stack frontend architecture with Next.js 15 App Router, a custom SVG charting engine, and real-time AI streaming.

---

## ✨ Features

| Feature | Description |
|---|---|
| **CSV Upload & Parsing** | Drag-and-drop or click-to-upload; parsed off the main thread using a **Web Worker** so large files never block the UI |
| **Auto-generated Dashboard** | KPI cards, sparklines, trend line, category breakdown, and a fully sortable & paginated transactions table — all built from your CSV without configuration |
| **AI Narrative Insights** | One-click analysis that generates a structured `[SUMMARY] / [TREND] / [RISK] / [OPPORTUNITY]` report using streaming LLM output |
| **AI Copilot Panel** | Persistent chat sidebar backed by GPT-4o / Gemini with full conversation history and per-session chat management |
| **Dark Mode** | System-aware theme with FOUC-free blocking script injected in `<head>` |
| **Responsive Layout** | Collapsible sidebar synced via Redux; mobile hamburger wired to the same state |

---

## 🏗 Tech Stack

- **Framework**: Next.js 15 (App Router, React 19, Turbopack)
- **Styling**: Tailwind CSS 4.0 (CSS-first config)
- **State Management**: Redux Toolkit (`@reduxjs/toolkit`)
- **AI / Streaming**: Vercel AI SDK (`ai`, `@ai-sdk/google`, `@ai-sdk/openai`)
- **CSV Parsing**: PapaParse (run inside a Web Worker)
- **Charts**: Custom lightweight SVG — zero charting library dependencies
- **Language**: TypeScript (strict mode)

---

## 🚀 Getting Started

```bash
# 1. Clone and install
git clone https://github.com/your-username/insight-copilot.git
cd insight-copilot
npm install

# 2. Set environment variables
cp .env.example .env.local
# Edit .env.local and add your keys:
#   GOOGLE_GENERATIVE_AI_API_KEY=...
#   OPENAI_API_KEY=...          (optional)

# 3. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GOOGLE_GENERATIVE_AI_API_KEY` | Yes | Google Gemini API key (used for AI insights and copilot) |
| `OPENAI_API_KEY` | Optional | OpenAI key (swap provider in `/api/copilot/route.ts`) |

> **Security**: API keys are consumed exclusively in Next.js Route Handlers (`/app/api/**`) — they are never shipped to the client bundle.

---

## 🗂 Project Structure

```
app/
├── (dashboard)/          # Route group — main app shell
│   ├── dashboard/        # Main dashboard page
│   ├── datasets/         # Upload & manage CSV files
│   ├── ai-insights/      # AI-generated report page
│   └── settings/         # Preferences
├── api/
│   ├── copilot/          # Streaming chat route handler
│   └── insights/         # AI narrative generation
├── components/
│   ├── layout/           # Sidebar, Header, MobileMenuButton
│   └── ui/               # DashboardCharts, TransactionsTable, AICopilot…
├── hooks/                # useCsvParser (Web Worker bridge)
├── lib/                  # buildDashboard, worker.ts, parse.ts
├── store/                # Redux slices (uiSlice) + hooks
└── types/                # Shared TypeScript interfaces
```

---

## 🎨 Design Highlights

- **Zero charting library** — SVG trend lines, sparklines, and bar charts are hand-computed with pure math (min/max normalisation, bezier control points) for minimal bundle size.
- **Web Worker offloading** — PapaParse runs on a dedicated thread; results are posted back via `onmessage`. The worker is properly terminated on hook unmount.
- **FOUC-free dark mode** — An inline synchronous script reads `localStorage` and sets the `dark` class before the first paint, eliminating any flash of unstyled content.
- **Reactive pagination** — Table page count is a derived value computed after filtering and sorting, so it always stays in sync.

---

## 📄 License

MIT
