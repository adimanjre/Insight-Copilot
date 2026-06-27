"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Sparkles,
  Send,
  Bot,
  User,
  X,
  Plus,
  History,
  Trash2,
  AlertCircle,
  ChevronLeft,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import { Message, ChatSession } from "../../types";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import {
  closeCopilot,
  setChatquery,
  setChatSessions,
  setChatId as setCurrentSessionId,
} from "../../store/uiSlice";
import {
  loadChatSessions,
  saveChatSession,
  deleteChatSession,
} from "../../lib/idb";

// ── Constants ──────────────────────────────────────────────────────────────────

const SUGGESTION_CHIPS = [
  "What are the top trends?",
  "Summarise key metrics",
  "Show month-over-month changes",
  "List top records by value",
];

export const WELCOME = (name?: string): Message => ({
  id: "welcome",
  role: "assistant",
  content: name
    ? `Hello! I'm your AI Analytics Copilot for **${name}**. Ask me about trends, anomalies, comparisons, or any specific values in the dataset.`
    : "Hello! I'm your AI Analytics Copilot. Upload and select a dataset, then ask me anything about it.",
  timestamp: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }),
});

// Wrapper keeps Date.now() out of the component closure — React compiler flags it as impure there
function getTimestamp(): number {
  return Date.now();
}

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60_000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// ── Markdown renderer ──────────────────────────────────────────────────────────

const MD: Components = {
  p: ({ children }) => <p className="mb-1.5 last:mb-0">{children}</p>,
  strong: ({ children }) => (
    <strong className="font-bold text-slate-900 dark:text-neutral-100">
      {children}
    </strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  ul: ({ children }) => (
    <ul className="list-disc pl-4 space-y-0.5 mb-1.5">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-4 space-y-0.5 mb-1.5">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  pre: ({ children }) => (
    <pre className="bg-slate-100 dark:bg-neutral-700 p-2 rounded-lg text-[10px] font-mono overflow-x-auto mb-1.5">
      {children}
    </pre>
  ),
  code: ({ children, className }) => {
    const isBlock = Boolean(className);
    if (isBlock) return <code className={className}>{children}</code>;
    return (
      <code className="bg-slate-100 dark:bg-neutral-700 px-1 py-0.5 rounded text-[10px] font-mono text-indigo-600 dark:text-indigo-400">
        {children}
      </code>
    );
  },
  table: ({ children }) => (
    <div className="overflow-x-auto mb-1.5">
      <table className="text-[10px] border-collapse w-full">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-slate-200 dark:border-neutral-600 px-2 py-1 bg-slate-50 dark:bg-neutral-700 font-bold text-left">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border border-slate-200 dark:border-neutral-600 px-2 py-1">
      {children}
    </td>
  ),
};

// ── Sub-components ─────────────────────────────────────────────────────────────

function MessageBubble({
  msg,
  isStreamingThis,
}: {
  msg: Message;
  isStreamingThis: boolean;
}) {
  const isUser = msg.role === "user";
  return (
    <div className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}>
      <div
        className={`flex items-center gap-1.5 mb-1 text-[9px] text-slate-400 dark:text-neutral-500 font-medium ${isUser ? "flex-row-reverse" : ""}`}
      >
        {isUser ? (
          <User size={10} />
        ) : (
          <Bot size={10} className="text-indigo-500" />
        )}
        <span>{isUser ? "You" : "Insight"}</span>
        <span>·</span>
        <span>{msg.timestamp}</span>
      </div>

      <div
        className={`p-3 text-xs max-w-[88%] rounded-2xl shadow-xs leading-relaxed ${
          isUser
            ? "bg-indigo-600 text-white rounded-tr-none font-medium"
            : "bg-white dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 rounded-tl-none border border-slate-200/60 dark:border-neutral-800/80"
        }`}
      >
        {isUser ? (
          <span>{msg.content}</span>
        ) : (
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={MD}>
            {msg.content}
          </ReactMarkdown>
        )}
        {isStreamingThis && (
          <span className="inline-block w-1.5 h-3.5 bg-indigo-500 rounded-sm ml-0.5 animate-pulse align-middle" />
        )}
      </div>
    </div>
  );
}

function ThinkingIndicator() {
  return (
    <div className="flex flex-col items-start">
      <div className="flex items-center gap-1.5 mb-1 text-[9px] text-slate-400 dark:text-neutral-500">
        <Bot size={10} className="text-indigo-500" />
        <span>Insight is thinking…</span>
      </div>
      <div className="flex gap-1.5 items-center px-4 py-3 bg-white dark:bg-neutral-800 rounded-2xl rounded-tl-none border border-slate-200/50 dark:border-neutral-800/80">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

function HistoryPanel({
  sessions,
  currentSessionId,
  onSelect,
  onDelete,
  onNew,
  onClose,
}: {
  sessions: ChatSession[];
  currentSessionId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
  onClose: () => void;
}) {
  const sorted = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div className="absolute inset-0 z-20 bg-white dark:bg-neutral-900 flex flex-col">
      {/* Panel header */}
      <div className="p-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="text-xs font-bold text-slate-800 dark:text-neutral-100">
            Chat History
          </span>
        </div>
        <button
          onClick={onNew}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer"
        >
          <Plus size={11} />
          New Chat
        </button>
      </div>

      {/* Session list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        {sorted.length === 0 ? (
          <p className="text-center text-xs text-slate-400 dark:text-neutral-500 py-10">
            No sessions yet
          </p>
        ) : (
          sorted.map((session) => {
            const isActive = session.id === currentSessionId;
            return (
              <div
                key={session.id}
                onClick={() => onSelect(session.id)}
                className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all group ${
                  isActive
                    ? "bg-indigo-50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800/60"
                    : "bg-slate-50/60 dark:bg-neutral-800/30 border-slate-200 dark:border-neutral-800 hover:border-slate-300 dark:hover:border-neutral-700"
                }`}
              >
                <div className="min-w-0 flex-1 mr-2">
                  <p className="text-xs font-bold text-slate-800 dark:text-neutral-100 truncate">
                    {session.title}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-neutral-500 mt-0.5">
                    {session.messages.length} messages ·{" "}
                    {relativeTime(session.updatedAt)}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(session.id);
                  }}
                  title="Delete session"
                  className="p-1.5 rounded-lg text-slate-300 dark:text-neutral-600 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 opacity-0 group-hover:opacity-100 transition-all cursor-pointer shrink-0"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function AICopilot() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((s) => s.ui.copilotOpen);
  const activeDataset = useAppSelector((s) => s.ui.activeDataset);
  const customDatasets = useAppSelector((s) => s.ui.customDatasets);

  const activeEntry = customDatasets.find((d) => d.id === activeDataset);
  const datasetName = activeEntry?.name;
  const activeData = activeEntry?.data;

  // Session state
  // const [sessions, setSessions] = useState<ChatSession[]>([]);
  const sessions = useAppSelector((s) => s.ui.chatSessions);
  // const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const currentSessionId = useAppSelector((s) => s.ui.currentChatId);
  const currentSession =
    sessions.find((s) => s.id === currentSessionId) ?? null;
  const messages = currentSession?.messages ?? [];

  // UI state
  const inputValue = useAppSelector((s) => s.ui.chatQuery);
  const setInputValue = (value: string) => {
    dispatch(setChatquery(value));
  };
  // const [inputValue, setInputValue] = useState(aiInsightQuery);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const accRef = useRef(""); // mutable streaming buffer — avoids React compiler immutability error

  // Streaming cursor: last assistant message while it has content coming in
  const lastMsg = messages[messages.length - 1];
  const isThinking =
    isStreaming && lastMsg?.role === "assistant" && lastMsg.content === "";
  const isStreamingContent =
    isStreaming && lastMsg?.role === "assistant" && lastMsg.content.length > 0;

  // Build concise dataset context (sent with every chat request)
  const buildContext = useCallback((): string => {
    if (!activeData) return "No dataset loaded.";
    const lines = [
      `Dataset: "${datasetName}"`,
      `Records: ${activeData.transactions.length}`,
      `Columns: ${(activeData.rawHeaders ?? []).join(", ")}`,
    ];
    if (activeData.kpiCards?.length) {
      lines.push(
        "KPIs: " +
          activeData.kpiCards.map((c) => `${c.title}=${c.value}`).join(" | "),
      );
    }
    if (activeData.categoryData?.length) {
      lines.push(
        "Top categories: " +
          activeData.categoryData
            .slice(0, 5)
            .map((c) => `${c.label}(${c.value})`)
            .join(", "),
      );
    }
    return lines.join("\n");
  }, [activeData, datasetName]);

  // Create a new session and persist it
  const createSession = useCallback(
    (datasetId: string): ChatSession => {
      const session: ChatSession = {
        id: crypto.randomUUID(),
        datasetId,
        title: "New Chat",
        messages: [WELCOME(datasetName)],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      dispatch(setChatSessions((prevSessions) => [...prevSessions, session]));
      dispatch(setCurrentSessionId(session.id));
      saveChatSession(session);
      return session;
    },
    [datasetName, dispatch, sessions],
  );

  // Load sessions from IDB when the active dataset changes.
  // All setState calls are inside the async .then() callback — satisfies React compiler rule.
  useEffect(() => {
    abortRef.current?.abort();

    loadChatSessions(activeDataset ?? "").then((loaded) => {
      // setShowHistory(false);
      console.log("loaded chats ", loaded);
      setError(null);
      if (!activeDataset) {
        dispatch(setChatSessions([]));
        dispatch(setCurrentSessionId(null));
        return;
      }
      if (loaded.length > 0) {
        const sorted = [...loaded].sort((a, b) => b.updatedAt - a.updatedAt);
        dispatch(setChatSessions(sorted));
        dispatch(setCurrentSessionId(sorted[0].id));
      } else {
        dispatch(setChatSessions([]));
        dispatch(setCurrentSessionId(null));
        createSession(activeDataset);
      }
    });
  }, [activeDataset]);

  // Auto-scroll on new messages or streaming
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, isStreaming]);

  // Cleanup stream on unmount
  useEffect(
    () => () => {
      abortRef.current?.abort();
    },
    [],
  );

  // Send a message and stream the response
  const handleSend = async (text: string) => {
    if (!text.trim() || isStreaming || !currentSessionId || !activeDataset)
      return;
    const startedAt = getTimestamp();

    // Capture values now — avoid stale closure reads after awaits
    const sessionId = currentSessionId;
    const session = sessions.find((s) => s.id === sessionId)!;
    const currentMessages = session.messages;
    const isFirst =
      currentMessages.filter((m) => m.role === "user").length === 0;
    const sessionTitle = isFirst ? text.slice(0, 50) : session.title;

    const ts = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      timestamp: ts,
    };
    const assistantId = crypto.randomUUID();
    const assistantPlaceholder: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: ts,
    };

    // Optimistic UI update
    const updateSession = sessions.map((s) => {
      return s.id !== sessionId
        ? s
        : {
            ...s,
            title: sessionTitle,
            messages: [...currentMessages, userMsg, assistantPlaceholder],
            updatedAt: Date.now(),
          };
    });
    dispatch(setChatSessions(updateSession));
    setInputValue("");
    setIsStreaming(true);
    setError(null);

    // Only send last 10 exchanges to limit token cost
    const apiHistory = [...currentMessages, userMsg]
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content }));

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: apiHistory,
          datasetContext: buildContext(),
        }),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.error ?? `Server error ${res.status}`);
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      accRef.current = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accRef.current += decoder.decode(value, { stream: true });
        // Update state with streaming content
        dispatch(
          setChatSessions((prevSessions) =>
            prevSessions.map((s) =>
              s.id !== sessionId
                ? s
                : {
                    ...s,
                    messages: s.messages.map((m) =>
                      m.id === assistantId
                        ? { ...m, content: accRef.current }
                        : m,
                    ),
                  },
            ),
          ),
        );
      }

      // Persist finalised session to IDB
      const finalMessages = [
        ...currentMessages,
        userMsg,
        { ...assistantPlaceholder, content: accRef.current },
      ];
      const finalSession: ChatSession = {
        id: sessionId,
        datasetId: activeDataset,
        title: sessionTitle,
        messages: finalMessages,
        createdAt: session.createdAt,
        updatedAt: startedAt,
      };
      saveChatSession(finalSession);
      dispatch(
        setChatSessions((prevSessions) =>
          prevSessions.map((s) => (s.id === sessionId ? finalSession : s)),
        ),
      );
    } catch (err) {
      if ((err as Error).name === "AbortError") return;
      setError(err instanceof Error ? err.message : "Something went wrong");
      // Roll back the empty assistant placeholder
      setChatSessions(
        sessions.map((s) =>
          s.id !== sessionId
            ? s
            : {
                ...s,
                messages: s.messages.filter((m) => m.id !== assistantId),
              },
        ),
      );
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
    }
  };

  const handleNewSession = () => {
    if (!activeDataset) return;
    createSession(activeDataset);
    setShowHistory(false);
    setError(null);
  };

  const handleSelectSession = (id: string) => {
    dispatch(setCurrentSessionId(id));
    setShowHistory(false);
    setError(null);
  };

  const handleDeleteSession = (id: string) => {
    deleteChatSession(id);
    dispatch(setChatSessions(sessions.filter((s) => s.id !== id)));
    setInputValue("");
    if (currentSessionId === id) {
      const remaining = sessions.filter((s) => s.id !== id);
      if (remaining.length > 0) {
        dispatch(setCurrentSessionId(remaining[0].id));
      } else if (activeDataset) {
        createSession(activeDataset);
      } else {
        dispatch(setCurrentSessionId(null));
      }
    }
  };

  if (!isOpen) return null;

  return (
    <section className="fixed inset-y-0 right-0 z-40 w-full md:relative md:inset-auto md:w-80 lg:w-96 shrink-0 bg-white dark:bg-neutral-900 border-l border-slate-200 dark:border-neutral-800 flex flex-col h-screen overflow-hidden select-none shadow-xl relative">
      {/* History overlay — slides over the copilot panel */}
      {showHistory && (
        <HistoryPanel
          sessions={sessions}
          currentSessionId={currentSessionId}
          onSelect={handleSelectSession}
          onDelete={handleDeleteSession}
          onNew={handleNewSession}
          onClose={() => setShowHistory(false)}
        />
      )}

      {/* ── Header ── */}
      <div className="p-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between bg-white dark:bg-neutral-900 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-800 dark:text-neutral-100">
                Insight Copilot
              </span>
              <span className="px-1.5 py-0.5 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 text-[9px] font-extrabold rounded">
                LIVE
              </span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-medium truncate">
              {currentSession?.title ?? "Select a dataset to begin"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={handleNewSession}
            title="New Chat"
            disabled={!activeDataset}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Plus size={15} />
          </button>
          <button
            onClick={() => setShowHistory(true)}
            title="Chat History"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
          >
            <History size={15} />
          </button>
          <button
            onClick={() => dispatch(closeCopilot())}
            title="Close"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* ── Message timeline ── */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/40 dark:bg-neutral-900/40"
      >
        {messages
          .filter(
            (msg) =>
              !(isStreaming && msg.role === "assistant" && msg.content === ""),
          )
          .map((msg) => (
            <MessageBubble
              key={msg.id}
              msg={msg}
              isStreamingThis={isStreamingContent && msg.id === lastMsg?.id}
            />
          ))}

        {isThinking && <ThinkingIndicator />}

        {error && (
          <div className="flex items-start gap-2 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/40 rounded-xl text-xs text-rose-600 dark:text-rose-400">
            <AlertCircle size={13} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* ── Footer ── */}
      <div className="p-4 border-t border-slate-100 dark:border-neutral-800 bg-white dark:bg-neutral-900 shrink-0">
        {/* Suggestion chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-3 no-scrollbar flex-nowrap">
          {SUGGESTION_CHIPS.map((chip) => (
            <button
              key={chip}
              onClick={() => handleSend(chip)}
              disabled={isStreaming || !activeDataset}
              className="px-2.5 py-1 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 dark:bg-neutral-800 dark:hover:bg-neutral-700/80 dark:hover:text-indigo-400 border border-slate-200/80 dark:border-neutral-700/80 rounded-lg text-[10px] text-slate-600 dark:text-neutral-300 font-semibold transition-all shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input row */}
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !isStreaming) handleSend(inputValue);
            }}
            placeholder={
              activeDataset
                ? "Ask a question about this data…"
                : "Select a dataset to start chatting…"
            }
            disabled={isStreaming || !activeDataset}
            className="w-full bg-slate-50 dark:bg-neutral-800 border border-slate-200/80 dark:border-neutral-800/80 rounded-xl px-4 py-2.5 pr-10 text-xs focus:outline-hidden focus:border-indigo-400 dark:focus:border-indigo-500 transition-colors placeholder:text-slate-400 dark:placeholder:text-neutral-500 text-slate-800 dark:text-neutral-100 disabled:opacity-50"
            id="copilot-input"
          />
          <button
            onClick={() => handleSend(inputValue)}
            disabled={isStreaming || !inputValue.trim() || !activeDataset}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 dark:disabled:bg-neutral-700 text-white rounded-lg flex items-center justify-center transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Send size={12} />
          </button>
        </div>
      </div>
    </section>
  );
}
