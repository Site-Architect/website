"use client";

import { useState, useEffect, useCallback } from "react";
import { ChevronDown, ChevronUp, Clock, Coins, MessageSquare, RefreshCw } from "lucide-react";
import { getPagePromptLogs, PromptLog } from "@/app/actions/design/logs";

type PromptHistoryProps = {
  pageId: string;
  refreshTrigger?: number; // Increment this to trigger a refresh
};

export default function PromptHistory({ pageId, refreshTrigger = 0 }: PromptHistoryProps) {
  const [logs, setLogs] = useState<PromptLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  const fetchLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await getPagePromptLogs(pageId, 10);
      setLogs(data);
    } catch (error) {
      console.error("Error fetching prompt logs:", error);
    } finally {
      setIsLoading(false);
    }
  }, [pageId]);

  // Initial fetch and refresh when trigger changes
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs, refreshTrigger]);

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Zojuist";
    if (diffMins < 60) return `${diffMins} min geleden`;
    if (diffHours < 24) return `${diffHours} uur geleden`;
    if (diffDays < 7) return `${diffDays} dagen geleden`;
    
    return new Date(date).toLocaleDateString("nl-NL", {
      day: "numeric",
      month: "short",
    });
  };

  const truncateMessage = (message: string, maxLength = 50) => {
    if (message.length <= maxLength) return message;
    return message.slice(0, maxLength) + "...";
  };

  if (logs.length === 0 && !isLoading) {
    return null; // Don't show anything if there are no logs
  }

  return (
    <div className="bg-white/5 rounded-lg border border-white/10 overflow-hidden">
      {/* Header - always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-3 py-2.5 flex items-center justify-between hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-white/60" />
          <span className="text-xs font-medium text-white/80">
            Prompt Geschiedenis
          </span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/10 text-white/60">
            {logs.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isLoading ? (
            <RefreshCw className="w-3 h-3 text-white/40 animate-spin" />
          ) : (
            isExpanded ? (
              <ChevronUp className="w-4 h-4 text-white/40" />
            ) : (
              <ChevronDown className="w-4 h-4 text-white/40" />
            )
          )}
        </div>
      </button>

      {/* Expandable content */}
      {isExpanded && (
        <div className="border-t border-white/10 max-h-64 overflow-y-auto">
          {isLoading ? (
            <div className="p-3 text-center">
              <RefreshCw className="w-4 h-4 text-white/40 animate-spin mx-auto" />
            </div>
          ) : logs.length === 0 ? (
            <div className="p-3 text-center text-xs text-white/40">
              Geen prompts gevonden
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="px-3 py-2 hover:bg-white/5 transition-colors"
                >
                  <p className="text-xs text-white/70 mb-1 line-clamp-2">
                    {truncateMessage(log.message, 80)}
                  </p>
                  <div className="flex items-center justify-between text-[10px] text-white/40">
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <Coins className="w-3 h-3" />
                        {log.creditsUsed}
                      </span>
                      <span className="text-white/20">•</span>
                      <span>
                        {log.inputTokens + log.outputTokens} tokens
                      </span>
                    </div>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatTime(log.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
