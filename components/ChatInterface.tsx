"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import CitationCard from "./CitationCard";

type Citation = {
  sectionNumber: string;
  sectionTitle: string;
  text: string;
  source: string;
};

type Message = {
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
};

type ChatInterfaceProps = {
  apiKey: string;
  uploadedDocs: string[];
};

const EXAMPLE_QUESTIONS = [
  "What is Section 302 of the IPC?",
  "How do I file an FIR in India?",
  "What are my rights as a tenant under Indian law?",
];

function parseCitations(header: string | null): Citation[] {
  if (!header) return [];
  try {
    const binary = atob(header);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder("utf-8").decode(bytes);
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? (parsed as Citation[]) : [];
  } catch {
    return [];
  }
}

export default function ChatInterface({
  apiKey,
  uploadedDocs,
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, isLoading]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    setError(null);
    setInput("");

    const userMessage: Message = { role: "user", content: trimmed };
    const placeholder: Message = {
      role: "assistant",
      content: "",
      citations: [],
    };
    setMessages((prev) => [...prev, userMessage, placeholder]);
    setIsLoading(true);

    try {
      const response = await fetch("/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed, apiKey }),
      });

      if (!response.ok) {
        let message = "Request failed";
        try {
          const data = await response.json();
          message = data?.error ?? message;
        } catch {
          // ignore
        }
        throw new Error(message);
      }

      const citations = parseCitations(response.headers.get("X-Citations"));

      if (!response.body) throw new Error("No response stream");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let assistantText = "";
      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        assistantText += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = {
            role: "assistant",
            content: assistantText,
            citations: [],
          };
          return next;
        });
      }

      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: "assistant",
          content: assistantText,
          citations,
        };
        return next;
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      setError(message);
      setMessages((prev) => {
        const next = [...prev];
        if (next[next.length - 1]?.role === "assistant") {
          next[next.length - 1] = {
            role: "assistant",
            content: `⚠ ${message}`,
            citations: [],
          };
        }
        return next;
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const showEmptyState = messages.length === 0;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-blue-500/20 bg-[#070B17]">
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 py-6 sm:px-6 scroll-smooth"
      >
        {showEmptyState ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <svg
              className="h-14 w-14 text-blue-400/80"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d="M12 3v18" />
              <path d="M5 21h14" />
              <path d="M5 7h14" />
              <path d="M5 7l-3 7a4 4 0 008 0l-3-7" />
              <path d="M19 7l-3 7a4 4 0 008 0l-3-7" />
            </svg>
            <p className="mt-4 text-base font-medium text-white">
              {uploadedDocs.length === 0
                ? "Upload a document or ask about Indian law"
                : "Ask about your documents or Indian law"}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              {EXAMPLE_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => send(q)}
                  disabled={isLoading}
                  className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3.5 py-1.5 text-xs text-blue-200 transition hover:border-blue-400 hover:bg-blue-500/20 hover:text-white disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ul className="space-y-5">
            {messages.map((m, idx) => {
              const isLastAssistant =
                idx === messages.length - 1 && m.role === "assistant";
              const showTypingDots = isLastAssistant && isLoading && m.content === "";

              if (m.role === "user") {
                return (
                  <li key={idx} className="flex justify-end">
                    <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-blue-600 px-4 py-2.5 text-sm text-white shadow-[0_0_15px_-5px_rgba(59,130,246,0.6)]">
                      {m.content}
                    </div>
                  </li>
                );
              }

              return (
                <li key={idx} className="flex flex-col items-start gap-3">
                  <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-slate-800 bg-[#0A0F1E] px-4 py-3 text-sm leading-relaxed text-slate-100">
                    {showTypingDots ? <TypingDots /> : (
                      <span className="whitespace-pre-wrap">{m.content}</span>
                    )}
                  </div>
                  {m.citations && m.citations.length > 0 && (
                    <div className="ml-2 grid w-full max-w-[85%] gap-2">
                      {m.citations.map((c, i) => (
                        <CitationCard
                          key={`${c.source}-${c.sectionNumber}-${i}`}
                          sectionNumber={c.sectionNumber}
                          sectionTitle={c.sectionTitle}
                          text={c.text}
                          source={c.source}
                        />
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {error && (
        <div className="border-t border-red-500/30 bg-red-500/10 px-4 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="border-t border-slate-800 bg-[#0A0F1E] px-3 py-3 sm:px-4"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a legal question..."
            disabled={isLoading}
            className="flex-1 rounded-xl border border-slate-700 bg-[#070B17] px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={isLoading || input.trim() === ""}
            aria-label="Send"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500 text-white shadow-[0_0_18px_-5px_rgba(59,130,246,0.7)] transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:shadow-none"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="M13 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1" aria-label="Assistant is typing">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.3s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400 [animation-delay:-0.15s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400" />
    </span>
  );
}
