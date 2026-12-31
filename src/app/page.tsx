import { Suspense } from "react";
import { LinkList } from "@/components/link-list";
import { ShortenForm } from "@/components/shorten-form";
import { getAppUrl } from "@/lib/env";
import { parsePage } from "@/lib/validation";

export default async function Home({ searchParams }: PageProps<"/">) {
  const page = parsePage((await searchParams).page);

  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-14 sm:py-24">
      <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        Pendekkan URL panjangmu
      </h1>
      <p className="mt-3 text-lg text-muted">
        Tempel URL, pilih alias kalau mau, lalu bagikan link atau QR code-nya.
      </p>
      <ShortenForm host={new URL(getAppUrl()).host} />
      <section aria-labelledby="list-heading" className="mt-16">
        <h2 id="list-heading" className="text-2xl font-semibold tracking-tight">
          Link kamu
        </h2>
        <Suspense key={page} fallback={<p className="mt-4 text-muted">Memuat daftar…</p>}>
          <LinkList page={page} />
        </Suspense>
      </section>
    </main>
  );
}
