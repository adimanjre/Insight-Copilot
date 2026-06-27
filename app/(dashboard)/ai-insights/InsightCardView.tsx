"use client";
import { WELCOME } from "@/app/components/ui/AICopilot";
import { InsightCard } from "@/app/components/ui/InsightCard";
import { saveChatSession } from "@/app/lib/idb";
import { useAppDispatch, useAppSelector } from "@/app/store/hooks";
import { setChatId, setChatquery, setChatSessions } from "@/app/store/uiSlice";
import { ChatSession, InsightItem } from "@/app/types";
import { useCallback } from "react";

const InsightCardView = ({ insights }: { insights: InsightItem[] }) => {
  const activeDataset = useAppSelector((s) => s.ui.activeDataset);
  const customDatasets = useAppSelector((s) => s.ui.customDatasets);
  const sessions = useAppSelector((s) => s.ui.chatSessions);
  const dispatch = useAppDispatch();

  const activeEntry = customDatasets.find((d) => d.id === activeDataset);
  const datasetName = activeEntry?.name;

  const createSession = useCallback(
    (datasetId: string, query: string): ChatSession => {
      const session: ChatSession = {
        id: crypto.randomUUID(),
        datasetId,
        title: "New Chat",
        messages: [WELCOME(datasetName)],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      dispatch(setChatSessions([session, ...sessions]));
      dispatch(setChatId(session.id));
      dispatch(setChatquery(query));
      saveChatSession(session);
      return session;
    },
    [],
  );

  const handleAskCopilot = (query: string) => {
    if (activeDataset) {
      createSession(activeDataset, query);
    }
    const chatInput = document.querySelector(
      "#copilot-input",
    ) as HTMLInputElement | null;

    if (chatInput) {
      chatInput.focus();
    }
  };
  return (
    <div className="grid grid-cols-1 gap-4">
      {insights.map((insight) => (
        <InsightCard
          key={insight.title}
          insight={insight}
          onAskCopilot={handleAskCopilot}
        />
      ))}
    </div>
  );
};

export default InsightCardView;
