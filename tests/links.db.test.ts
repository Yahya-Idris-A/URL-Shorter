import { expect, it } from "vitest";
import { getDb } from "@/db";
import { links, rateLimits } from "@/db/schema";
import { AliasTakenError, createLink, getUrlByCode, LINKS_PER_PAGE, listLinks } from "@/lib/links";
import { checkRateLimit, deleteOldRateLimits, RATE_LIMIT } from "@/lib/rate-limit";

const url = "https://contoh.com/";

it("membuat kode acak dan menemukannya kembali tanpa peduli huruf besar", async () => {
  const code = await createLink({ url });
  expect(code).toMatch(/^[2-9a-hjkmnp-z]{7}$/);
  expect(await getUrlByCode(code.toUpperCase())).toBe(url);
});

it("mengembalikan undefined untuk kode yang tidak ada atau tidak valid", async () => {
  expect(await getUrlByCode("tidak-ada")).toBeUndefined();
  expect(await getUrlByCode("favicon.ico")).toBeUndefined();
});

it("hanya satu yang berhasil saat alias yang sama dibuat bersamaan", async () => {
  const results = await Promise.allSettled(
    Array.from({ length: 5 }, (_, i) => createLink({ url: `${url}${i}`, alias: "rebutan" })),
  );
  const rejected = results.filter((r) => r.status === "rejected");
  expect(rejected).toHaveLength(4);
  expect(rejected.every((r) => r.reason instanceof AliasTakenError)).toBe(true);
});

it("mencoba kode lain saat bentrok, lalu menyerah setelah 5 kali", async () => {
  await createLink({ url, alias: "bentrok" });
  const codes = ["bentrok", "bentrok", "kosong1"];
  expect(await createLink({ url }, () => codes.shift()!)).toBe("kosong1");

  let calls = 0;
  await expect(createLink({ url }, () => (calls++, "bentrok"))).rejects.toThrow();
  expect(calls).toBe(5);
});

it("membatasi per IP dan per menit, juga saat permintaan bersamaan", async () => {
  const now = Date.UTC(2030, 0, 1, 0, 0, 15);
  const results = await Promise.all(
    Array.from({ length: RATE_LIMIT + 3 }, () => checkRateLimit("1.1.1.1", now)),
  );
  expect(results.filter((r) => r.allowed)).toHaveLength(RATE_LIMIT);
  expect(results[0].retryAfterSeconds).toBe(45);
  expect((await checkRateLimit("2.2.2.2", now)).allowed).toBe(true);
  expect((await checkRateLimit("1.1.1.1", now + 60_000)).allowed).toBe(true);
});

it("menyimpan IP secara tersamar dan membersihkan baris lama", async () => {
  await checkRateLimit("3.3.3.3");
  const rows = await getDb().select().from(rateLimits);
  expect(rows.length).toBeGreaterThan(0);
  expect(rows.every((row) => /^[0-9a-f]{64}$/.test(row.key))).toBe(true);

  await deleteOldRateLimits(Date.UTC(2031, 0, 1));
  expect(await getDb().select().from(rateLimits)).toHaveLength(0);
});

it("menampilkan link dari yang terbaru, per halaman", async () => {
  await getDb().delete(links);
  expect(await listLinks(1)).toEqual({ items: [], hasNext: false });

  for (let i = 1; i <= LINKS_PER_PAGE; i++) await createLink({ url, alias: `daftar-${i}` });
  expect((await listLinks(1)).hasNext).toBe(false);

  await createLink({ url, alias: "paling-baru" });
  const first = await listLinks(1);
  expect(first.items).toHaveLength(LINKS_PER_PAGE);
  expect(first.items[0].code).toBe("paling-baru");
  expect(first.hasNext).toBe(true);

  const second = await listLinks(2);
  expect(second.items.map((link) => link.code)).toEqual(["daftar-1"]);
  expect(second.hasNext).toBe(false);
});
