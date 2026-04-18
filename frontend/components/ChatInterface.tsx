"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { UIMessage, ChatMessage as ChatMessageType } from "@/types";
import { sendChatMessage } from "@/lib/api";
import ChatMessageComponent from "./ChatMessage";
import { Send, Laptop, RotateCcw } from "lucide-react";

const STARTER_PROMPTS = [
  "I need a lightweight laptop for programming under $1500",
  "What's the best gaming laptop with RTX 4070?",
  "Compare MacBook Air M3 vs Dell XPS 13",
  "Best laptop for a college student on a budget?",
  "I need a workstation for 3D rendering and video editing",
];

export default function ChatInterface() {
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const buildHistory = (): ChatMessageType[] => {
    return messages
      .filter((m) => !m.isLoading)
      .map((m) => ({ role: m.role, content: m.content }));
  };

  const handleSend = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    setInput("");

    const userMessage: UIMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: messageText,
    };

    const loadingMessage: UIMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      isLoading: true,
    };

    setMessages((prev) => [...prev, userMessage, loadingMessage]);
    setIsLoading(true);

    try {
      const history = buildHistory();
      const response = await sendChatMessage(
        messageText,
        history,
        conversationId
      );

      setConversationId(response.conversation_id);

      const assistantMessage: UIMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: response.message,
        laptops: response.laptops,
        comparison: response.comparison,
      };

      setMessages((prev) =>
        prev.filter((m) => m.id !== loadingMessage.id).concat(assistantMessage)
      );
    } catch {
      const errorMessage: UIMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          "Sorry, something went wrong. Please make sure the backend server is running and try again.",
      };

      setMessages((prev) =>
        prev.filter((m) => m.id !== loadingMessage.id).concat(errorMessage)
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleReset = () => {
    setMessages([]);
    setConversationId(null);
    setInput("");
    inputRef.current?.focus();
  };

  return (
    <div className="flex h-[calc(100vh-56px)] flex-col">
      {messages.length > 0 && (
        <div className="flex justify-end border-b border-[var(--border)] bg-[var(--bg-secondary)] px-6 py-2">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Chat
          </button>
        </div>
      )}

      <main className="flex-1 overflow-y-auto chat-scrollbar px-6 py-6">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center">
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--accent-soft)]">
              <Laptop className="h-8 w-8 text-[var(--accent)]" />
            </div>
            <h2 className="mb-2 text-xl font-semibold text-[var(--text-primary)]">
              Find Your Perfect Laptop
            </h2>
            <p className="mb-8 max-w-md text-center text-sm text-[var(--text-secondary)]">
              Tell me what you need and I&apos;ll recommend the best laptops from
              our database of 50+ models across all major brands.
            </p>
            <div className="grid max-w-2xl gap-2 sm:grid-cols-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-3 text-left text-sm text-[var(--text-secondary)] transition-all hover:border-[var(--accent)] hover:text-[var(--text-primary)] hover:shadow-lg hover:shadow-[var(--accent-soft)]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto max-w-4xl space-y-6">
            {messages.map((msg) => (
              <ChatMessageComponent key={msg.id} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      <footer className="border-t border-[var(--border)] bg-[var(--bg-secondary)] px-6 py-4">
        <div className="mx-auto flex max-w-4xl items-end gap-3">
          <div className="relative flex-1">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about laptops — e.g. &quot;Best laptop for video editing under $2000&quot;"
              rows={1}
              className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg-card)] px-4 py-3 pr-12 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] outline-none transition-colors focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)]"
              style={{ minHeight: "44px", maxHeight: "120px" }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = "auto";
                target.style.height = `${Math.min(target.scrollHeight, 120)}px`;
              }}
            />
          </div>
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white transition-all hover:bg-[var(--accent-hover)] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-2 text-center text-[10px] text-[var(--text-muted)]">
          LaptopAdvisor uses AI to search and recommend. Always verify details before purchasing.
        </p>
      </footer>
    </div>
  );
}
