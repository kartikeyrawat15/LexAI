"use client";

import { useEffect, useState } from "react";
import SettingsModal from "@/components/SettingsModal";
import UploadZone from "@/components/UploadZone";
import ChatInterface from "@/components/ChatInterface";

const STORAGE_KEY = "lexai_api_key";

const PRE_INDEXED = [
  { code: "IPC", label: "Indian Penal Code" },
  { code: "CrPC", label: "Code of Criminal Procedure" },
  { code: "Constitution", label: "Constitution of India" },
];

export default function Home() {
  const [apiKey, setApiKey] = useState("");
  const [uploadedDocs, setUploadedDocs] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [contradictions, setContradictions] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [contradictError, setContradictError] = useState<string | null>(null);
  const [showContradict, setShowContradict] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && stored.trim()) {
      setApiKey(stored);
    } else {
      setShowSettings(true);
    }
  }, []);

  const handleSaveKey = (key: string) => {
    localStorage.setItem(STORAGE_KEY, key);
    setApiKey(key);
  };

  const handleUpload = async (file: File) => {
    if (!apiKey) {
      setShowSettings(true);
      return;
    }
    setIsUploading(true);
    setUploadError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("apiKey", apiKey);
      formData.append("source", file.name);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data?.success) {
        throw new Error(data?.error ?? "Upload failed");
      }

      setUploadedDocs((prev) =>
        prev.includes(file.name) ? prev : [...prev, file.name]
      );
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleFindContradictions = async () => {
    if (uploadedDocs.length < 2 || !apiKey) return;
    setIsAnalyzing(true);
    setContradictError(null);
    setContradictions(null);
    setShowContradict(true);
    try {
      const res = await fetch("/api/contradict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documents: uploadedDocs, apiKey }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        throw new Error(data?.error ?? "Analysis failed");
      }
      setContradictions(data.contradictions ?? "");
    } catch (err) {
      setContradictError(
        err instanceof Error ? err.message : "Analysis failed"
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <main className="flex h-screen w-screen overflow-hidden bg-[#070B17] text-white">
      <aside className="flex h-full w-80 shrink-0 flex-col border-r border-slate-800 bg-[#0A0F1E]">
        <div className="flex items-start justify-between px-5 pt-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/15 ring-1 ring-blue-500/40">
              <svg
                className="h-5 w-5 text-blue-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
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
            </div>
            <div>
              <h1 className="text-lg font-semibold leading-tight">LexAI</h1>
              <p className="text-xs text-slate-400">
                Indian Legal Intelligence
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="Settings"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-blue-300"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 008.91 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 8.91a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-5 pt-6">
          <UploadZone
            onUpload={handleUpload}
            isUploading={isUploading}
            uploadedDocs={uploadedDocs}
          />
          {uploadError && (
            <p className="mt-2 text-xs text-red-400">{uploadError}</p>
          )}

          <section className="mt-8">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Knowledge Base
            </h2>
            <ul className="mt-3 space-y-2">
              {PRE_INDEXED.map((doc) => (
                <li
                  key={doc.code}
                  className="flex items-center gap-3 rounded-lg border border-slate-800 bg-[#070B17] px-3 py-2.5"
                >
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </span>
                  <div className="flex flex-1 flex-col">
                    <span className="text-sm font-medium text-slate-100">
                      {doc.code}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {doc.label}
                    </span>
                  </div>
                  <span className="text-[11px] font-medium text-emerald-400">
                    Pre-indexed
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {uploadedDocs.length >= 2 && (
          <div className="border-t border-slate-800 p-4">
            <button
              type="button"
              onClick={handleFindContradictions}
              disabled={isAnalyzing}
              className="w-full rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_18px_-5px_rgba(59,130,246,0.7)] transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:shadow-none"
            >
              {isAnalyzing ? "Analyzing..." : "Find Contradictions"}
            </button>
          </div>
        )}
      </aside>

      <section className="flex h-full flex-1 flex-col p-4 sm:p-6">
        {apiKey ? (
          <ChatInterface apiKey={apiKey} uploadedDocs={uploadedDocs} />
        ) : (
          <div className="flex h-full items-center justify-center rounded-2xl border border-blue-500/20 bg-[#0A0F1E] p-10 text-center">
            <div>
              <p className="text-base font-medium text-white">
                Add your Gemini API key to start
              </p>
              <button
                type="button"
                onClick={() => setShowSettings(true)}
                className="mt-4 rounded-lg bg-blue-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-400"
              >
                Open Settings
              </button>
            </div>
          </div>
        )}
      </section>

      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onSave={handleSaveKey}
      />

      {showContradict && (
        <ContradictionsModal
          isLoading={isAnalyzing}
          error={contradictError}
          contradictions={contradictions}
          documents={uploadedDocs}
          onClose={() => setShowContradict(false)}
        />
      )}
    </main>
  );
}

type ContradictionsModalProps = {
  isLoading: boolean;
  error: string | null;
  contradictions: string | null;
  documents: string[];
  onClose: () => void;
};

function ContradictionsModal({
  isLoading,
  error,
  contradictions,
  documents,
  onClose,
}: ContradictionsModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-4 max-h-[80vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-blue-500/30 bg-[#0A0F1E] shadow-[0_0_40px_-10px_rgba(59,130,246,0.5)]"
      >
        <header className="flex items-start justify-between border-b border-slate-800 px-6 py-4">
          <div>
            <h3 className="text-base font-semibold text-white">
              Contradiction Analysis
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              Comparing {documents.length} documents
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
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
              <path d="M18 6L6 18" />
              <path d="M6 6l12 12" />
            </svg>
          </button>
        </header>
        <div className="max-h-[60vh] overflow-y-auto px-6 py-5">
          {isLoading && (
            <p className="text-sm text-slate-300">
              Analyzing documents for contradictions...
            </p>
          )}
          {error && (
            <p className="text-sm text-red-400">{error}</p>
          )}
          {!isLoading && !error && contradictions && (
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-200">
              {contradictions}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
