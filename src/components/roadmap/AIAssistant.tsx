"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bot,
  User,
  Send,
  X,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { Course, GeneratedSemester, RoadmapMode } from "@/types/course";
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

interface AIAssistantProps {
  courses: Course[];
  semesters: GeneratedSemester[];
  mode: RoadmapMode;
  currentGPA: number;
  maxCredits: number;
}

const SUGGESTED_QUESTION_KEYS = [
  "chat.questions.what.next",
  "chat.questions.hardest",
  "chat.questions.credits.left",
  "chat.questions.graduate.four",
  "chat.questions.fastest.plan",
  "chat.questions.prerequisites",
  "chat.questions.gpa.status",
];

export function AIAssistant({
  courses,
  semesters,
  mode,
  currentGPA,
  maxCredits,
}: AIAssistantProps) {
  const { language, t } = useLanguage();

  // Get translated suggested questions
  const suggestedQuestions = SUGGESTED_QUESTION_KEYS.map(key => t(key));
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Add welcome message when opened
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const welcome = processAIQuery("", courses, semesters, mode, currentGPA, maxCredits);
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
  }, [isOpen, messages.length, courses, semesters, mode, currentGPA, maxCredits]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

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

      // Simulate AI processing delay
      setTimeout(() => {
        const response = processAIQuery(
          query,
          courses,
          semesters,
          mode,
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
    [courses, semesters, mode, currentGPA, maxCredits]
  );

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      handleSend(suggestion);
    },
    [handleSend]
  );

  const formatMessage = (content: string) => {
    // Convert markdown-style formatting to HTML
    const formatted = content
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n/g, "<br/>");

    // Split by lines and format
    const lines = formatted.split("<br/>");
    return lines.map((line, i) => {
      if (line.startsWith("•") || line.match(/^\d+\./)) {
        return (
          <p key={i} className="text-sm text-gray-700 dark:text-gray-300 pl-3 -indent-3 ml-2">
            {line}
          </p>
        );
      }
      return (
        <p
          key={i}
          className={cn(
            "text-sm",
            i === 0
              ? "text-gray-900 dark:text-white font-medium"
              : "text-gray-700 dark:text-gray-300",
            i > 0 && "mt-1"
          )}
          dangerouslySetInnerHTML={{ __html: line }}
        />
      );
    });
  };

  return (
    <>
      {/* Chat button */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full",
          "bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-[0_20px_45px_-16px_rgba(37,99,235,0.8)]",
          "hover:scale-105 transition-all duration-200",
          isOpen && "hidden"
        )}
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className={cn(
              "fixed bottom-6 right-6 z-50 w-[400px] max-w-[calc(100vw-2rem)]",
              "rounded-2xl border border-gray-200/50 dark:border-gray-700/50",
              "bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-2xl",
              "flex flex-col",
              "h-[600px] max-h-[calc(100vh-6rem)]"
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500">
                  <Bot className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-white">
                    {t("chat.header.title")}
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {t("chat.header.subtitle")}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <X className="h-4 w-4 text-gray-500" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-2",
                    msg.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  {msg.role === "assistant" && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-500">
                      <Bot className="h-4 w-4 text-white" />
                    </div>
                  )}

                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl p-3",
                      msg.role === "user"
                        ? "bg-blue-500 text-white rounded-tr-md"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-tl-md"
                    )}
                  >
                    {msg.role === "assistant" ? (
                      <div className="space-y-0.5">
                        {formatMessage(msg.content)}
                      </div>
                    ) : (
                      <p className="text-sm">{msg.content}</p>
                    )}

                    {/* Suggestions */}
                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="mt-3 space-y-1.5 border-t border-gray-200 dark:border-gray-700 pt-2">
                        {msg.suggestions.slice(0, 4).map((suggestion) => (
                          <button
                            key={suggestion}
                            onClick={() => handleSuggestionClick(suggestion)}
                            className="block w-full text-left text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg px-2 py-1 transition-colors"
                          >
                            <Sparkles className="h-3 w-3 inline mr-1" />
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700">
                      <User className="h-4 w-4 text-gray-500" />
                    </div>
                  )}
                </div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <div className="flex gap-2">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-500">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-md p-3">
                    <div className="flex gap-1">
                      <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                      <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                      <div className="h-2 w-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(input);
                }}
                className="flex gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t("chat.placeholder")}
                  className="flex-1 h-10 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 transition-colors"
                  disabled={isTyping}
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

