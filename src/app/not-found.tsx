import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-2xl px-5 py-20 sm:py-28">
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Link tidak ditemukan
      </h1>
      <p className="mt-3 text-muted">
        Periksa lagi ejaannya. Mungkin ada huruf yang tertukar atau tertinggal.
      </p>
      <Link href="/" className="button mt-8">
        Buat link pendek
      </Link>
    </main>
  );
}
