"use client";

import type { UIMessage } from "@/types";
import LaptopCard from "./LaptopCard";
import ComparisonTable from "./ComparisonTable";
import { Bot, User } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface Props {
  message: UIMessage;
}

function stripStructuredBlocks(text: string): string {
  return text
    .replace(/```laptops\s*\n[\s\S]*?\n```/g, "")
    .replace(/```comparison\s*\n[\s\S]*?\n```/g, "")
    .trim();
}

export default function ChatMessage({ message }: Props) {
  const isUser = message.role === "user";

  if (message.isLoading) {
    return (
      <div className="flex items-start gap-3 animate-fade-in-up">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-soft)]">
          <Bot className="h-4 w-4 text-[var(--accent)]" />
        </div>
        <div className="flex items-center gap-1 pt-2">
          <span className="typing-dot h-2 w-2 rounded-full bg-[var(--accent)]" />
          <span className="typing-dot h-2 w-2 rounded-full bg-[var(--accent)]" />
          <span className="typing-dot h-2 w-2 rounded-full bg-[var(--accent)]" />
        </div>
      </div>
    );
  }

  const cleanContent = isUser
    ? message.content
    : stripStructuredBlocks(message.content);

  return (
    <div className={`flex items-start gap-3 animate-fade-in-up ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
          isUser
            ? "bg-[var(--bg-tertiary)]"
            : "bg-[var(--accent-soft)]"
        }`}
      >
        {isUser ? (
          <User className="h-4 w-4 text-[var(--text-secondary)]" />
        ) : (
          <Bot className="h-4 w-4 text-[var(--accent)]" />
        )}
      </div>

      <div className={`max-w-[85%] space-y-4 ${isUser ? "text-right" : ""}`}>
        <div
          className={`rounded-xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? "bg-[var(--accent)] text-white ml-auto"
              : "bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border)]"
          }`}
        >
          {isUser ? (
            <p>{cleanContent}</p>
          ) : (
            <div className="prose prose-invert prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
              <ReactMarkdown>{cleanContent}</ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && message.laptops && message.laptops.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {message.laptops.map((laptop) => (
              <LaptopCard key={laptop.id} laptop={laptop} />
            ))}
          </div>
        )}

        {!isUser && message.comparison && (
          <ComparisonTable data={message.comparison} />
        )}
      </div>
    </div>
  );
}
