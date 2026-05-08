"use client";

import { useEffect, useRef, useState } from "react";

type CitationCardProps = {
  sectionNumber: string;
  sectionTitle: string;
  text: string;
  source: string;
};

const SOURCE_STYLES: Record<string, string> = {
  IPC: "bg-blue-500/15 text-blue-300 ring-1 ring-blue-500/30",
  CrPC: "bg-purple-500/15 text-purple-300 ring-1 ring-purple-500/30",
  Constitution: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30",
};

const DEFAULT_BADGE =
  "bg-slate-500/15 text-slate-300 ring-1 ring-slate-500/30";

const COLLAPSED_LINES = 3;

export default function CitationCard({
  sectionNumber,
  sectionTitle,
  text,
  source,
}: CitationCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [collapsedHeight, setCollapsedHeight] = useState(0);
  const [fullHeight, setFullHeight] = useState(0);

  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (!el) return;

    const measure = () => {
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
      const clamped = Number.isFinite(lineHeight)
        ? lineHeight * COLLAPSED_LINES
        : el.scrollHeight;
      setCollapsedHeight(clamped);
      setFullHeight(el.scrollHeight);
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [text]);

  const badgeClass = SOURCE_STYLES[source] ?? DEFAULT_BADGE;
  const isOverflowing = fullHeight > collapsedHeight + 1;
  const containerHeight = expanded
    ? fullHeight
    : Math.min(collapsedHeight, fullHeight);

  return (
    <div className="group rounded-xl border border-blue-500/20 bg-[#0A0F1E] p-4 transition-all duration-200 hover:border-blue-400/50 hover:shadow-[0_0_25px_-8px_rgba(59,130,246,0.55)]">
      <div className="flex items-center gap-2">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
        >
          {source}
        </span>
        <span className="text-xs text-slate-500">Section {sectionNumber}</span>
      </div>

      <h3 className="mt-3 text-sm font-semibold text-white">
        Section {sectionNumber} — {sectionTitle}
      </h3>

      <div
        className="mt-2 overflow-hidden transition-[height] duration-300 ease-in-out"
        style={{ height: containerHeight ? `${containerHeight}px` : undefined }}
      >
        <p
          ref={textRef}
          className="text-sm leading-relaxed text-slate-300 whitespace-pre-wrap"
        >
          {text}
        </p>
      </div>

      {isOverflowing && (
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          className="mt-2 text-xs font-medium text-blue-400 transition hover:text-blue-300"
          aria-expanded={expanded}
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
}
