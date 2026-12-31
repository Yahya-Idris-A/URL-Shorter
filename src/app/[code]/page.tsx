import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getUrlByCode } from "@/lib/links";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false } };

// Jangan tambahkan loading.tsx di sini: streaming akan mengubah status 307/404 menjadi 200.
export default async function RedirectPage({ params }: PageProps<"/[code]">) {
  const { code } = await params;
  const url = await getUrlByCode(code);
  if (!url) notFound();
  redirect(url);
}
