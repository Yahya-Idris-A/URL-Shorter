import Link from "next/link";
import { connection } from "next/server";
import { getAppUrl } from "@/lib/env";
import { listLinks } from "@/lib/links";
import { CopyButton } from "./copy-button";

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Jakarta",
});

export async function LinkList({ page }: { page: number }) {
  await connection();

  // Form tetap harus bisa dipakai walau daftar gagal dimuat.
  const result = await listLinks(page).catch((error) => {
    console.error("Gagal memuat daftar link", error);
    return null;
  });
  if (!result) {
    return <p className="mt-4 text-danger">Daftar link gagal dimuat. Muat ulang halaman ini.</p>;
  }

  const { items, hasNext } = result;
  const appUrl = getAppUrl();

  return (
    <>
      {items.length === 0 ? (
        <p className="mt-4 text-muted">
          {page === 1
            ? "Belum ada link. Link yang kamu buat akan muncul di sini."
            : "Tidak ada link di halaman ini."}
        </p>
      ) : (
        <ul className="mt-2 divide-y divide-line/40">
          {items.map((link) => {
            const shortUrl = `${appUrl}/${link.code}`;
            return (
              <li key={link.code} className="flex items-center gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <a
                    href={shortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-mono break-all text-accent underline underline-offset-4"
                  >
                    /{link.code}
                  </a>
                  <p className="mt-1 truncate text-sm" title={link.url}>
                    {link.url}
                  </p>
                  <time
                    dateTime={link.createdAt.toISOString()}
                    className="mt-1 block text-sm text-muted"
                  >
                    {dateFormat.format(link.createdAt)}
                  </time>
                </div>
                <CopyButton
                  text={shortUrl}
                  ariaLabel={`Salin link ${link.code}`}
                  className="min-w-24 shrink-0"
                />
              </li>
            );
          })}
        </ul>
      )}

      {(page > 1 || hasNext) && (
        <nav aria-label="Halaman daftar link" className="mt-4 flex items-center gap-3">
          {page > 1 && (
            <Link href={page === 2 ? "/" : `/?page=${page - 1}`} scroll={false} className="button-secondary">
              Lebih baru
            </Link>
          )}
          {hasNext && (
            <Link href={`/?page=${page + 1}`} scroll={false} className="button-secondary">
              Lebih lama
            </Link>
          )}
          <span className="text-sm text-muted">Halaman {page}</span>
        </nav>
      )}
    </>
  );
}
