"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import type { CreatedLink, CreateLinkErrors, CreateLinkResponse } from "@/lib/types";
import { LinkResult } from "./link-result";

export function ShortenForm({ host }: { host: string }) {
  const [errors, setErrors] = useState<CreateLinkErrors>({});
  const [result, setResult] = useState<CreatedLink | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const urlRef = useRef<HTMLInputElement>(null);
  const aliasRef = useRef<HTMLInputElement>(null);

  function showErrors(next: CreateLinkErrors) {
    setErrors(next);
    if (next.url) urlRef.current?.focus();
    else if (next.alias) aliasRef.current?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);

    setPending(true);
    setErrors({});
    setResult(null);
    try {
      const response = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: data.get("url"), alias: data.get("alias") }),
      });
      const body = (await response.json()) as CreateLinkResponse;
      if ("errors" in body) {
        showErrors(body.errors);
      } else {
        setResult(body);
        form.reset();
        router.refresh(); // memuat ulang daftar link
      }
    } catch {
      setErrors({ form: "Tidak bisa terhubung ke server. Periksa koneksimu lalu coba lagi." });
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="mt-10 space-y-6">
        <div>
          <label htmlFor="url" className="mb-2 block font-semibold">
            URL panjang
          </label>
          <div className="field">
            <input
              ref={urlRef}
              id="url"
              name="url"
              type="url"
              inputMode="url"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="https://contoh.com/halaman"
              required
              aria-invalid={Boolean(errors.url)}
              aria-describedby={errors.url ? "url-error" : undefined}
            />
          </div>
          {errors.url && <FieldError id="url-error" message={errors.url} />}
        </div>

        <div>
          <label htmlFor="alias" className="mb-2 block font-semibold">
            Alias <span className="font-normal text-muted">(opsional)</span>
          </label>
          <div className="field">
            <span className="max-w-1/2 truncate pl-3.5 font-mono text-muted">{host}/</span>
            <input
              ref={aliasRef}
              id="alias"
              name="alias"
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={32}
              className="pl-0!"
              aria-invalid={Boolean(errors.alias)}
              aria-describedby={errors.alias ? "alias-hint alias-error" : "alias-hint"}
            />
          </div>
          <p id="alias-hint" className="mt-2 text-sm text-muted">
            3–32 karakter: huruf, angka, - atau _. Kosongkan untuk kode acak.
          </p>
          {errors.alias && <FieldError id="alias-error" message={errors.alias} />}
        </div>

        {errors.form && (
          <p role="alert" className="text-danger">
            {errors.form}
          </p>
        )}

        <button type="submit" className="button w-full sm:w-auto" disabled={pending}>
          {pending ? "Memendekkan…" : "Pendekkan"}
        </button>
      </form>

      {result && <LinkResult key={result.shortUrl} link={result} />}
    </>
  );
}

function FieldError({ id, message }: { id: string; message: string }) {
  return (
    <p id={id} role="alert" className="mt-2 text-sm text-danger">
      {message}
    </p>
  );
}
