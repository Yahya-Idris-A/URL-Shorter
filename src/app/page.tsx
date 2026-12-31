import { ShortenForm } from "@/components/shorten-form";
import { getAppUrl } from "@/lib/env";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-14 sm:py-24">
      <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        Pendekkan URL panjangmu
      </h1>
      <p className="mt-3 text-lg text-muted">
        Tempel URL, pilih alias kalau mau, lalu bagikan link atau QR code-nya.
      </p>
      <ShortenForm host={new URL(getAppUrl()).host} />
    </main>
  );
}
