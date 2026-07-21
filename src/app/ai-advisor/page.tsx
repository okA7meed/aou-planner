"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, User, Send, Sparkles, MessageCircle, BrainCircuit } from "lucide-react";
import { useCourseStore } from "@/store/useCourseStore";
import { processAIQuery, AIResponse } from "@/lib/aiEngine";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-provider";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestions?: string[];
  timestamp: Date;
}

const SUGGESTED_QUESTIONS = [
  "chat.questions.what.next",
  "chat.questions.hardest",
  "chat.questions.credits.left",
  "chat.questions.graduate.four",
  "chat.questions.fastest.plan",
  "chat.questions.prerequisites",
  "chat.questions.gpa.status",
];

export default function AIAdvisorPage() {
  const {
    courses,
    generatedSemesters,
    roadmapMode,
    currentGPA,
    maxCredits,
  } = useCourseStore();

  const { t } = useLanguage();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Add welcome message
  useEffect(() => {
    if (messages.length === 0) {
      const welcome = processAIQuery("", courses, generatedSemesters, roadmapMode, currentGPA, maxCredits);
      setMessages([
        {
          id: "welcome",
          role: "assistant",
          content: welcome.message,
          suggestions: welcome.suggestions,
          timestamp: new Date(),
        },
      ]);
    }
  }, []);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = useCallback(
    (query: string) => {
      if (!query.trim()) return;

      const userMessage: Message = {
        id: `user-${Date.now()}`,
        role: "user",
        content: query.trim(),
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInput("");
      setIsTyping(true);

      setTimeout(() => {
        const response = processAIQuery(
          query,
          courses,
          generatedSemesters,
          roadmapMode,
          currentGPA,
          maxCredits
        );

        const assistantMessage: Message = {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: response.message,
          suggestions: response.suggestions,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMessage]);
        setIsTyping(false);
      }, 800);
    },
    [courses, generatedSemesters, roadmapMode, currentGPA, maxCredits]
  );

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      handleSend(suggestion);
    },
    [handleSend]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  const formatMessage = (content: string) => {
    const formatted = content
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br/>");

    const lines = formatted.split("<br/>");
    return lines.map((line, i) => {
      if (line.startsWith("•") || line.match(/^\d+\./)) {
        return (
          <p key={i} className="text-sm text-[var(--foreground)]/80 pl-3 -indent-3 ml-2">
            {line}
          </p>
        );
      }
      return (
        <p
          key={i}
          className={cn(
            "text-sm",
            i === 0 ? "text-[var(--foreground)] font-medium" : "text-[var(--foreground)]/80",
            i > 0 && "mt-1"
          )}
          dangerouslySetInnerHTML={{ __html: line }}
        />
      );
    });
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-6 h-[calc(100vh-3rem)] flex flex-col">
        <div className="flex items-center gap-2 mb-4">
          <Bot className="h-5 w-5 text-[var(--primary)]" />
          <h1 className="text-xl font-semibold text-[var(--foreground)]">{t("aiadvisor.header")}</h1>
        </div>

        <div className="mb-4 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--primary)]/15 bg-gradient-to-br from-[var(--primary)]/10 via-[var(--card)] to-[var(--success)]/10">
          <div className="p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[var(--card)] shadow-sm">
                <BrainCircuit className="h-5 w-5 text-[var(--primary)]" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--foreground)]">Your academic co-pilot</p>
                <p className="mt-1 text-sm text-[var(--muted-foreground)]">
                  Ask about your next semester, prerequisite locks, graduation timing, or GPA strategy and get a contextual answer instantly.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Chat Container */}
        <div className="flex-1 flex flex-col rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)]/80 backdrop-blur-xl overflow-hidden shadow-[var(--shadow-card)]">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center py-12">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--primary-muted)] mb-4">
                  <Bot className="h-7 w-7 text-[var(--primary)]" />
                </div>
                <h3 className="text-base font-semibold text-[var(--foreground)] mb-1">
                  {t("ai.title")}
                </h3>
                <p className="text-sm text-[var(--muted-foreground)] max-w-sm">
                  {t("ai.subtitle")}
                </p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-3",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {msg.role === "assistant" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--primary-muted)]">
                      <Bot className="h-4 w-4 text-[var(--primary)]" />
                    </div>
                  )}

                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl p-4 shadow-sm",
                      msg.role === "user"
                        ? "bg-[var(--primary)] text-[var(--primary-foreground)] rounded-tr-md"
                        : "bg-[var(--muted)] text-[var(--foreground)] rounded-tl-md"
                    )}
                  >
                    {msg.role === "assistant" ? (
                      <div className="space-y-0.5">{formatMessage(msg.content)}</div>
                    ) : (
                      <p className="text-sm">{msg.content}</p>
                    )}

                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="mt-3 space-y-1.5 border-t border-[var(--border)] pt-2">
                        {msg.suggestions.slice(0, 4).map((suggestion) => (
                          <button
                            key={suggestion}
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="block w-full text-left text-xs text-[var(--info)] hover:text-[var(--info)]/80 hover:bg-[var(--info-muted)] rounded-lg px-2 py-1 transition-colors"
                          >
                            <Sparkles className="h-3 w-3 inline mr-1" />
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]">
                      <User className="h-4 w-4 text-[var(--muted-foreground)]" />
                    </div>
                  )}
                </div>
              ))
            )}

            {isTyping && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--primary-muted)]">
                  <Bot className="h-4 w-4 text-[var(--primary)]" />
                </div>
                <div className="bg-[var(--muted)] rounded-2xl rounded-tl-md p-4">
                  <div className="flex gap-1">
                    <div className="h-2 w-2 bg-[var(--muted-foreground)] rounded-full animate-bounce" style={{ animationDelay: "0ms", animationDuration: "0.6s" }} />
                    <div className="h-2 w-2 bg-[var(--muted-foreground)] rounded-full animate-bounce" style={{ animationDelay: "150ms", animationDuration: "0.6s" }} />
                    <div className="h-2 w-2 bg-[var(--muted-foreground)] rounded-full animate-bounce" style={{ animationDelay: "300ms", animationDuration: "0.6s" }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-[var(--border)]">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t("ai.placeholder")}
                className="flex-1 h-10 rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm placeholder:text-[var(--muted-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] transition-colors"
                disabled={isTyping}
              />
              <button
                onClick={() => handleSend(input)}
                disabled={!input.trim() || isTyping}
                className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--primary)] text-[var(--primary-foreground)] disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Suggested questions */}
        <div className="mt-4">
          <p className="text-xs font-medium text-[var(--muted-foreground)] mb-2">
            {t("ai.suggested.questions")}
          </p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                onClick={() => handleSend(t(q))}
                className="text-xs px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--primary)] transition-colors"
              >
                {t(q)}
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Floating button as backup */}
      <div className="fixed bottom-6 right-6 z-50 lg:hidden">
        <button
          onClick={() => inputRef.current?.focus()}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] shadow-lg shadow-[var(--primary)]/30"
        >
          <MessageCircle className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

