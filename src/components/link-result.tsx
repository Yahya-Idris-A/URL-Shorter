"use client";

import QRCode from "qrcode";
import { useEffect, useRef, useState } from "react";
import type { CreatedLink } from "@/lib/types";

type CopyState = "idle" | "copied" | "failed";

const COPY_LABEL: Record<CopyState, string> = {
  idle: "Salin link",
  copied: "Tersalin",
  failed: "Gagal menyalin",
};

export function LinkResult({ link }: { link: CreatedLink }) {
  const [qr, setQr] = useState<string | null>(null);
  const [qrFailed, setQrFailed] = useState(false);
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const code = new URL(link.shortUrl).pathname.slice(1);

  useEffect(() => {
    headingRef.current?.focus();
    let active = true;
    QRCode.toDataURL(link.shortUrl, { width: 768, margin: 4, errorCorrectionLevel: "M" })
      .then((dataUrl) => active && setQr(dataUrl))
      .catch(() => active && setQrFailed(true));
    return () => {
      active = false;
    };
  }, [link.shortUrl]);

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = setTimeout(() => setCopyState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [copyState]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link.shortUrl);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <section
      aria-labelledby="result-heading"
      className="mt-12 flex flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-start"
    >
      <div className="min-w-0 flex-1">
        <h2
          id="result-heading"
          ref={headingRef}
          tabIndex={-1}
          className="font-semibold outline-none"
        >
          Link pendekmu siap
        </h2>
        <a
          href={link.shortUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-2 block font-mono text-xl break-all text-accent underline underline-offset-4 sm:text-2xl"
        >
          {link.shortUrl.replace(/^https?:\/\//, "")}
        </a>
        <p className="mt-3 truncate text-sm text-muted" title={link.url}>
          Menuju {link.url}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={copy} className="button-secondary min-w-36">
            <span aria-live="polite">{COPY_LABEL[copyState]}</span>
          </button>
          {qr && (
            <a href={qr} download={`qr-${code}.png`} className="button-secondary">
              Unduh QR
            </a>
          )}
        </div>
      </div>

      <div className="size-44 shrink-0 overflow-hidden rounded-lg bg-white">
        {qr && (
          // eslint-disable-next-line @next/next/no-img-element -- data URL, tidak perlu dioptimasi
          <img src={qr} alt={`QR code untuk ${link.shortUrl}`} className="size-full" />
        )}
        {qrFailed && <p className="p-4 text-sm text-black">QR code gagal dibuat.</p>}
      </div>
    </section>
  );
}
