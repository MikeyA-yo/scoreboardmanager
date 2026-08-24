"use client";

import { useState } from "react";
import { Check, Copy, Download, FileText, Presentation } from "lucide-react";
import { downloadScoreboardPdf, downloadScoreboardPptx } from "@/lib/export-scoreboard";
import { type ExportEvent } from "@/lib/scoreboard";

export function ExportActions({
  event,
  publicPath,
  showCopy = true,
}: {
  event: ExportEvent;
  publicPath: string;
  showCopy?: boolean;
}) {
  const [busy, setBusy] = useState<"pdf" | "pptx" | "copy" | null>(null);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const publicUrl =
    typeof window === "undefined" ? publicPath : `${window.location.origin}${publicPath}`;

  const copyLink = async () => {
    setBusy("copy");
    try {
      await navigator.clipboard.writeText(publicUrl);
      setCopied(true);
      setStatus("Public link copied.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatus("Could not copy the link. Copy it from the address bar instead.");
    } finally {
      setBusy(null);
    }
  };

  const exportFile = async (kind: "pdf" | "pptx") => {
    setBusy(kind);
    setStatus(kind === "pdf" ? "Preparing PDF…" : "Preparing PowerPoint…");
    try {
      if (kind === "pdf") await downloadScoreboardPdf(event);
      else await downloadScoreboardPptx(event);
      setStatus(kind === "pdf" ? "PDF downloaded." : "PowerPoint downloaded.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Download failed.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      {showCopy ? (
        <button type="button" className="btn btn-secondary" onClick={copyLink} disabled={busy !== null}>
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? "Copied" : "Copy public link"}
        </button>
      ) : null}
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => exportFile("pdf")}
        disabled={busy !== null}
        onMouseEnter={() => {
          void import("jspdf");
          void import("jspdf-autotable");
        }}
      >
        {busy === "pdf" ? <Download size={16} className="animate-pulse" aria-hidden="true" /> : <FileText size={16} aria-hidden="true" />}
        {busy === "pdf" ? "Downloading PDF…" : "Download PDF"}
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => exportFile("pptx")}
        disabled={busy !== null}
        onMouseEnter={() => {
          void import("pptxgenjs");
        }}
      >
        {busy === "pptx" ? <Download size={16} className="animate-pulse" aria-hidden="true" /> : <Presentation size={16} aria-hidden="true" />}
        {busy === "pptx" ? "Downloading PPTX…" : "Download PowerPoint"}
      </button>
      <p className="sr-only" aria-live="polite">
        {status ?? ""}
      </p>
    </div>
  );
}
