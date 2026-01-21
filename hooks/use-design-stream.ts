"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Data } from "@measured/puck";
import { 
  DesignAction, 
  DesignTaskFile, 
  ExtractedComponentSchema,
} from "@/lib/ai-design/types";
import { StreamEvent, TokenUsage } from "@/lib/ai-design";

export type DesignStreamState = {
  isStreaming: boolean;
  actions: DesignAction[];
  explanation: string;
  error: string | null;
  isDone: boolean;
  /** Elapsed time in seconds */
  elapsedTime: number;
  /** Token usage from the last generation */
  usage: TokenUsage | null;
  /** New credit balance after generation */
  newBalance: number | null;
};

export type UseDesignStreamOptions = {
  /** Called immediately when each action is received - use for auto-apply */
  onAction?: (action: DesignAction) => void;
  /** Called when credits are updated after generation */
  onCreditsUpdated?: (newBalance: number, creditsUsed: number) => void;
};

export type UseDesignStreamReturn = {
  state: DesignStreamState;
  generate: (params: {
    projectId: string;
    pageId: string;
    message: string;
    files: DesignTaskFile[];
    currentPageData: Data;
    componentSchemas: ExtractedComponentSchema[];
  }) => Promise<void>;
  cancel: () => void;
  reset: () => void;
};

const initialState: DesignStreamState = {
  isStreaming: false,
  actions: [],
  explanation: "",
  error: null,
  isDone: false,
  elapsedTime: 0,
  usage: null,
  newBalance: null,
};

export function useDesignStream(options?: UseDesignStreamOptions): UseDesignStreamReturn {
  const [state, setState] = useState<DesignStreamState>(initialState);
  const abortControllerRef = useRef<AbortController | null>(null);
  const onActionRef = useRef(options?.onAction);
  const onCreditsUpdatedRef = useRef(options?.onCreditsUpdated);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  
  // Keep the callback refs updated
  onActionRef.current = options?.onAction;
  onCreditsUpdatedRef.current = options?.onCreditsUpdated;

  // Timer effect
  useEffect(() => {
    if (state.isStreaming) {
      startTimeRef.current = Date.now();
      timerRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        setState(prev => ({ ...prev, elapsedTime: elapsed }));
      }, 100);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [state.isStreaming]);

  const reset = useCallback(() => {
    setState(initialState);
  }, []);

  const cancel = useCallback(() => {
    console.log("[useDesignStream] Cancelling...");
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    // Mark as done, not error - user cancelled intentionally
    setState(prev => ({
      ...prev,
      isStreaming: false,
      isDone: true,
      error: null,
    }));
  }, []);

  const generate = useCallback(async (params: {
    projectId: string;
    pageId: string;
    message: string;
    files: DesignTaskFile[];
    currentPageData: Data;
    componentSchemas: ExtractedComponentSchema[];
  }) => {
    console.log("[useDesignStream] Starting generation...");
    
    // Reset state
    setState({
      isStreaming: true,
      actions: [],
      explanation: "",
      error: null,
      isDone: false,
      elapsedTime: 0,
      usage: null,
      newBalance: null,
    });

    // Create abort controller
    abortControllerRef.current = new AbortController();

    try {
      console.log("[useDesignStream] Sending request to /api/design/generate");
      const response = await fetch("/api/design/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(params),
        signal: abortControllerRef.current.signal,
      });

      console.log("[useDesignStream] Response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate design");
      }

      if (!response.body) {
        throw new Error("No response body");
      }

      // Read the stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          console.log("[useDesignStream] Stream ended");
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        
        // Keep the last incomplete line in the buffer
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6).trim();
            if (!data) continue;

            try {
              const event = JSON.parse(data) as StreamEvent;
              console.log("[useDesignStream] Event received:", event.type);
              
              switch (event.type) {
                case "action":
                  console.log("[useDesignStream] Action:", event.action);
                  // Add action to the list
                  setState(prev => ({
                    ...prev,
                    actions: [...prev.actions, event.action],
                  }));
                  // Auto-apply if callback provided
                  if (onActionRef.current) {
                    console.log("[useDesignStream] Auto-applying action...");
                    onActionRef.current(event.action);
                  }
                  break;
                  
                case "text":
                  // Append to explanation
                  setState(prev => ({
                    ...prev,
                    explanation: prev.explanation + event.text,
                  }));
                  break;
                  
                case "error":
                  console.error("[useDesignStream] Error:", event.error);
                  setState(prev => ({
                    ...prev,
                    error: event.error,
                    isStreaming: false,
                  }));
                  return;
                  
                case "done":
                  // Parse usage and newBalance from the enhanced done event
                  const doneEvent = event as StreamEvent & { newBalance?: number };
                  const usage = event.usage;
                  const newBalance = doneEvent.newBalance ?? null;
                  
                  console.log("[useDesignStream] Done! Credits used:", usage.creditsUsed, "New balance:", newBalance);
                  
                  setState(prev => ({
                    ...prev,
                    isStreaming: false,
                    isDone: true,
                    usage,
                    newBalance,
                  }));
                  
                  // Notify parent component about credit update
                  if (onCreditsUpdatedRef.current && newBalance !== null) {
                    onCreditsUpdatedRef.current(newBalance, usage.creditsUsed);
                  }
                  return;
              }
            } catch (e) {
              console.error("[useDesignStream] Failed to parse event:", data, e);
            }
          }
        }
      }

      // Mark as done if we reach here (fallback, shouldn't normally happen)
      setState(prev => ({
        ...prev,
        isStreaming: false,
        isDone: true,
      }));

    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        console.log("[useDesignStream] Request cancelled");
        return;
      }

      console.error("[useDesignStream] Error:", error);
      setState(prev => ({
        ...prev,
        isStreaming: false,
        error: error instanceof Error ? error.message : "Unknown error",
      }));
    } finally {
      abortControllerRef.current = null;
    }
  }, []);

  return {
    state,
    generate,
    cancel,
    reset,
  };
}
