"use client";

import { useEffect, useState } from "react";

type SettingsModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (key: string) => void;
};

const STORAGE_KEY = "lexai_api_key";
const CLOSE_DELAY_MS = 800;

export default function SettingsModal({
  isOpen,
  onClose,
  onSave,
}: SettingsModalProps) {
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [hasExistingKey, setHasExistingKey] = useState(false);
  const [maskedPreview, setMaskedPreview] = useState("");

  useEffect(() => {
    if (!isOpen) return;

    setShowKey(false);
    setError(null);
    setSuccess(false);

    let existing: string | null = null;
    try {
      existing = localStorage.getItem(STORAGE_KEY);
    } catch {
      existing = null;
    }

    if (existing) {
      const masked = existing.slice(0, 8) + "...";
      setApiKey(masked);
      setMaskedPreview(masked);
      setHasExistingKey(true);
    } else {
      setApiKey("");
      setMaskedPreview("");
      setHasExistingKey(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setError("API key is required");
      return;
    }
    if (hasExistingKey && trimmed === maskedPreview) {
      setError("Enter a new key to replace the existing one");
      return;
    }

    try {
      localStorage.setItem(STORAGE_KEY, trimmed);
      const readback = localStorage.getItem(STORAGE_KEY);
      if (readback !== trimmed) {
        setError("Failed to save key, please try again");
        return;
      }
    } catch {
      setError("Failed to save key, please try again");
      return;
    }

    setError(null);
    setSuccess(true);
    onSave(trimmed);
    setTimeout(() => {
      onClose();
    }, CLOSE_DELAY_MS);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md mx-4 rounded-2xl border border-blue-500/30 bg-[#0A0F1E] p-7 shadow-[0_0_40px_-10px_rgba(59,130,246,0.5)] ring-1 ring-blue-500/10"
      >
        <h2
          id="settings-modal-title"
          className="text-xl font-semibold text-white"
        >
          Enter your Gemini API Key
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          Your key is stored locally and never sent to our servers
        </p>

        <div className="mt-6">
          <label
            htmlFor="api-key-input"
            className="block text-xs font-medium uppercase tracking-wide text-slate-400"
          >
            API Key
          </label>
          <div className="relative mt-2">
            <input
              id="api-key-input"
              type={showKey ? "text" : "password"}
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                if (error) setError(null);
                if (success) setSuccess(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSave();
              }}
              placeholder="AIza..."
              autoFocus
              disabled={success}
              className="w-full rounded-lg border border-slate-700 bg-[#070B17] px-3 py-2.5 pr-20 text-sm text-white placeholder-slate-600 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 disabled:opacity-60"
            />
            <button
              type="button"
              onClick={() => setShowKey((s) => !s)}
              className="absolute inset-y-0 right-2 my-auto h-7 rounded-md px-2 text-xs font-medium text-blue-400 transition hover:bg-blue-500/10 hover:text-blue-300"
            >
              {showKey ? "Hide" : "Show"}
            </button>
          </div>
          {hasExistingKey && !success && (
            <p className="mt-2 text-xs text-slate-400">
              Key already saved — enter a new one to replace
            </p>
          )}
          {error && (
            <p className="mt-2 text-xs text-red-400">{error}</p>
          )}
          {success && (
            <p className="mt-2 text-xs font-medium text-green-400">Saved ✓</p>
          )}
        </div>

        <a
          href="https://aistudio.google.com"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block text-sm text-blue-400 underline-offset-4 transition hover:text-blue-300 hover:underline"
        >
          Get a free key at aistudio.google.com
        </a>

        <button
          type="button"
          onClick={handleSave}
          disabled={success}
          className="mt-6 w-full rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_-5px_rgba(59,130,246,0.7)] transition hover:bg-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/50 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {success ? "Saved ✓" : "Save"}
        </button>

        <p className="mt-4 text-center text-xs text-slate-500">
          Free tier includes 15 requests per minute
        </p>
      </div>
    </div>
  );
}
