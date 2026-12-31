"use client";

import { useEffect, useState } from "react";

type CopyState = "idle" | "copied" | "failed";

export function CopyButton({
  text,
  label = "Salin",
  ariaLabel,
  className = "",
}: {
  text: string;
  label?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const [state, setState] = useState<CopyState>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  const labels: Record<CopyState, string> = {
    idle: label,
    copied: "Tersalin",
    failed: "Gagal menyalin",
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={state === "idle" ? ariaLabel : undefined}
      className={`button-secondary ${className}`}
    >
      <span aria-live="polite">{labels[state]}</span>
    </button>
  );
}
