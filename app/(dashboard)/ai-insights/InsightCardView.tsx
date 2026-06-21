"use client";
import { InsightCard } from "@/app/components/ui/InsightCard";
import { InsightItem } from "@/app/types";

const InsightCardView = ({ saasInsights }: { saasInsights: InsightItem[] }) => {
  const handleAskCopilot = (query: string) => {
    const chatInput = document.querySelector(
      'input[placeholder="Ask a question about this data..."]',
    ) as HTMLInputElement | null;

    if (chatInput) {
      chatInput.value = query;
      chatInput.focus();
    }
  };
  return (
    <div className="grid grid-cols-1 gap-4">
      {saasInsights.map((insight) => (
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
