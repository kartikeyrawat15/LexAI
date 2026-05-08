"use client";

import { useRef, useState, type DragEvent } from "react";

type UploadZoneProps = {
  onUpload: (file: File) => void;
  isUploading: boolean;
  uploadedDocs: string[];
};

function isPdf(file: File): boolean {
  const okType = file.type === "application/pdf";
  const okExt = file.name.toLowerCase().endsWith(".pdf");
  return okType || okExt;
}

export default function UploadZone({
  onUpload,
  isUploading,
  uploadedDocs,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!isPdf(file)) {
      setError("Only PDF files are supported");
      return;
    }
    setError(null);
    onUpload(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (isUploading) return;
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (isUploading) return;
    handleFiles(e.dataTransfer.files);
  };

  const openPicker = () => {
    if (isUploading) return;
    inputRef.current?.click();
  };

  const borderClass = isDragging
    ? "border-blue-400 bg-blue-500/10 shadow-[0_0_30px_-5px_rgba(59,130,246,0.6)]"
    : "border-slate-700 bg-[#0A0F1E] hover:border-blue-500/60 hover:bg-blue-500/5";

  return (
    <div className="w-full">
      <div
        onClick={openPicker}
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openPicker();
          }
        }}
        aria-disabled={isUploading}
        className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all duration-200 ${borderClass} ${
          isUploading ? "cursor-wait opacity-90" : "cursor-pointer"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {isUploading ? (
          <>
            <svg
              className="h-10 w-10 animate-spin text-blue-400"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
            <p className="mt-4 text-sm font-medium text-white">
              Indexing document...
            </p>
          </>
        ) : (
          <>
            <svg
              className={`h-12 w-12 transition-colors ${
                isDragging ? "text-blue-400" : "text-slate-500"
              }`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d="M16 16l-4-4-4 4" />
              <path d="M12 12v9" />
              <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
              <path d="M16 16l-4-4-4 4" />
            </svg>
            <p className="mt-4 text-base font-medium text-white">
              Drop your PDF here or click to browse
            </p>
            <p className="mt-1 text-sm text-slate-400">
              Contracts, FIRs, agreements, legal notices
            </p>
          </>
        )}
      </div>

      {error && (
        <p className="mt-3 text-sm text-red-400" role="alert">
          {error}
        </p>
      )}

      {uploadedDocs.length > 0 && (
        <ul className="mt-6 space-y-2">
          {uploadedDocs.map((name, idx) => (
            <li
              key={`${name}-${idx}`}
              className="flex items-center gap-3 rounded-lg border border-slate-800 bg-[#0A0F1E] px-3 py-2.5"
            >
              <svg
                className="h-5 w-5 shrink-0 text-blue-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                <path d="M14 2v6h6" />
                <path d="M9 13h6" />
                <path d="M9 17h6" />
              </svg>
              <span className="flex-1 truncate text-sm text-slate-200">
                {name}
              </span>
              <span
                className="flex items-center gap-1 text-xs font-medium text-emerald-400"
                aria-label="Indexed"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                Indexed
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
