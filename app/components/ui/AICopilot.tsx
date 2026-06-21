"use client";
import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Send,
  Bot,
  User,
  Trash2,
  X,
  MessageSquare,
  ArrowRightLeft,
} from "lucide-react";
import { Message } from "../../types";
import AIChartCard from "./AIChartCard";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { closeCopilot } from "../../store/uiSlice";

export default function AICopilot() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.ui.copilotOpen);
  const activeDataset = useAppSelector((state) => state.ui.activeDataset);
  const customDatasets = useAppSelector((state) => state.ui.customDatasets);

  const activeCustomDef = customDatasets.find((ds) => ds.id === activeDataset);

  const datasetName = activeCustomDef
    ? activeCustomDef.name
    : activeDataset === "saas"
      ? "SaaS Metrics"
      : activeDataset === "finance"
        ? "Personal Finance"
        : undefined;

  const datasetSummary =
    activeCustomDef
      ? `Name: ${activeCustomDef.name}\nTotal records: ${activeCustomDef.data.transactions.length}\nSample columns: ${activeCustomDef.data.transactions.length > 0 ? Object.keys(activeCustomDef.data.transactions[0]).join(", ") : ""}\nSample values:\n${activeCustomDef.data.transactions.slice(0, 4).map((t) => JSON.stringify(t)).join("\n")}`
      : undefined;

  const onClose = () => dispatch(closeCopilot());
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Suggested prompt chips based on active dataset
  const activeChips =
    activeDataset === "saas"
      ? [
          "Compare this month vs last month",
          "What's driving active user growth?",
          "Why is Churn rate dropping?",
          "Calculate SaaS LTV index",
        ]
      : [
          "What is driving this month's spend?",
          "How is my savings rate trending?",
          "Show my asset profile breakdown",
          "List high-value expenditures",
        ];

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // Initial welcome greeting
  useEffect(() => {
    if (messages.length === 0) {
      let greeting =
        "Hello! I am your AI Analytics Copilot. Ask me questions about columns, transaction histories, or trends in your custom uploaded dataset!";
      if (activeDataset === "saas") {
        greeting =
          "Hello! I am your SaaS Analytics Copilot. Ask me about your MRR trajectory, Active Users growth segments, or recent contract deals.";
      } else if (activeDataset === "finance") {
        greeting =
          "Hi there! I am your Personal Finance Analytics Copilot. Let me know if you would like me to audit your monthly budget, calculate saving caps, or examine investment assets.";
      }

      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: greeting,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }
  }, [activeDataset, messages]);

  // Handle Send action
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    try {
      // Build conversation history for API context
      const chatHistory = messages.map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: chatHistory,
          dataset: activeDataset,
          datasetName,
          datasetSummary,
        }),
      });

      const data = await res.json();

      // Artificial delay to mimic streaming analytics thinking
      setTimeout(() => {
        const assistantMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.text,
          chart: data.chart || undefined,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };
        setMessages((prev) => [...prev, assistantMsg]);
        setIsTyping(false);
      }, 750);
    } catch (e) {
      console.error(e);
      setTimeout(() => {
        // Fallback demo mock responds if endpoint is completely unavailable
        const fallbackMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: `Sure, I can map out those stats here! Working in offline mode: Let me query our static metrics database for you.`,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        };
        setMessages((prev) => [...prev, fallbackMsg]);
        setIsTyping(false);
      }, 700);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSendMessage(inputValue);
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  if (!isOpen) return null;

  return (
    <section className="fixed inset-y-0 right-0 z-40 w-full md:relative md:inset-auto md:w-80 lg:w-96 shrink-0 bg-white dark:bg-neutral-900 border-l border-slate-200 dark:border-neutral-800 flex flex-col h-screen overflow-hidden select-none shadow-xl">
      {/* Copilot Header */}
      <div className="p-4 border-b border-slate-100 dark:border-neutral-800 flex items-center justify-between bg-white dark:bg-neutral-900">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center">
            <Sparkles className="w-4.5 h-4.5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-800 dark:text-neutral-100">
                Insight Copilot
              </span>
              <span className="px-1.5 py-0.2 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-450 text-[9px] font-extrabold rounded">
                LIVE
              </span>
            </div>
            <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-medium">
              Using Gemini 3.5 Flash
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={clearChat}
            title="Clear Chat History"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer"
          >
            <Trash2 size={15} />
          </button>

          <button
            onClick={onClose}
            title="Minimize Panel"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-650 dark:hover:text-neutral-200 hover:bg-slate-100 dark:hover:bg-neutral-800 transition-all cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* Message Timeline */}
      <div
        className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/40 dark:bg-neutral-900/40"
        ref={scrollRef}
      >
        {messages.map((msg) => {
          const isUser = msg.role === "user";

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              {/* Profile Bubble */}
              <div
                className={`flex items-center gap-1.5 mb-1 text-[9px] text-slate-400 dark:text-neutral-500 font-medium ${isUser ? "flex-row-reverse" : ""}`}
              >
                {isUser ? (
                  <User size={10} />
                ) : (
                  <Bot size={10} className="text-indigo-500" />
                )}
                <span>{isUser ? "You" : "Insight"}</span>
                <span>•</span>
                <span>{msg.timestamp}</span>
              </div>

              {/* Message Block */}
              <div
                className={`p-3 text-xs max-w-[85%] rounded-2xl shadow-xs transition-all leading-relaxed ${
                  isUser
                    ? "bg-indigo-600 text-white rounded-tr-none font-medium"
                    : "bg-white dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 rounded-tl-none border border-slate-200/60 dark:border-neutral-800/80"
                }`}
              >
                {/* Standard formatting support */}
                <div className="whitespace-pre-wrap selection:bg-indigo-200 dark:selection:bg-indigo-900/65">
                  {msg.content}
                </div>

                {/* Inline chart if injected */}
                {msg.chart && <AIChartCard chart={msg.chart} />}
              </div>
            </div>
          );
        })}

        {/* Streaming Thinking State Indicator */}
        {isTyping && (
          <div className="flex flex-col items-start">
            <div className="flex items-center gap-1.5 mb-1 text-[9px] text-slate-400 dark:text-neutral-500">
              <Bot size={10} className="text-indigo-500" />
              <span>Insight is formulating response...</span>
            </div>

            <div className="flex gap-1.2 items-center px-4 py-3 bg-white dark:bg-neutral-800 rounded-2xl rounded-tl-none border border-slate-200/50 dark:border-neutral-800/80">
              <span
                className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"
                style={{ animationDelay: "0ms" }}
              ></span>
              <span
                className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"
                style={{ animationDelay: "150ms" }}
              ></span>
              <span
                className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"
                style={{ animationDelay: "300ms" }}
              ></span>
            </div>
          </div>
        )}
      </div>

      {/* Copilot Footer Prompt Drawer */}
      <div className="p-4 border-t border-slate-100 dark:border-neutral-800 bg-white dark:bg-neutral-900">
        {/* Suggestion Chips */}
        <div
          className="flex gap-1.5 overflow-x-auto pb-3 scrollbar-none no-scrollbar flex-nowrap"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {activeChips.map((chip) => (
            <button
              key={chip}
              onClick={() => handleSendMessage(chip)}
              className="px-2.5 py-1 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-650 dark:bg-neutral-800 dark:hover:bg-neutral-700/80 dark:hover:text-indigo-400 border border-slate-200/80 dark:border-neutral-700/80 rounded-lg text-[10px] text-slate-600 dark:text-neutral-300 font-semibold transition-all shrink-0 cursor-pointer shadow-3xs"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input box */}
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Ask a question about this data..."
            className="w-full bg-slate-50 dark:bg-neutral-800 border border-slate-200/80 dark:border-neutral-800/80 rounded-xl px-4 py-2.5 pr-10 text-xs focus:outline-hidden focus:border-indigo-400 dark:focus:border-indigo-500 transition-colors shadow-sm placeholder:text-slate-400 dark:placeholder:text-neutral-500 text-slate-800 dark:text-neutral-100"
          />
          <button
            onClick={() => handleSendMessage(inputValue)}
            className="absolute right-1.5 top-1.5 w-7.5 h-7.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center justify-center transition-colors shadow-sm cursor-pointer hover:shadow-indigo-500/20"
          >
            <Send size={12} />
          </button>
        </div>
      </div>
    </section>
  );
}
