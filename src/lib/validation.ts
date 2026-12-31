import { z } from "zod";

export const MAX_URL_LENGTH = 2048;
export const ALIAS_MIN = 3;
export const ALIAS_MAX = 32;

const CODE_PATTERN = /^[a-z0-9_-]{3,32}$/;

// Path yang dipakai Next.js/Vercel, ditambah nama yang mungkin dipakai halaman nanti.
const RESERVED = new Set([
  "_next",
  "_vercel",
  "about",
  "admin",
  "api",
  "dashboard",
  "login",
  "logout",
  "privacy",
  "register",
  "settings",
  "stats",
  "terms",
]);

export function isValidCode(code: string): boolean {
  return CODE_PATTERN.test(code);
}

function hostKey(url: URL): string {
  return url.host.replace(/\.(?=:|$)/, "");
}

function parseUrl(input: string, appUrl: string): { url: string } | { error: string } {
  // "contoh.com/halaman" dianggap https.
  const candidate = /^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`;

  if (!URL.canParse(candidate)) return { error: "URL tidak valid." };
  const url = new URL(candidate);

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { error: "URL harus diawali http:// atau https://." };
  }
  if (url.username || url.password) {
    return { error: "URL tidak boleh berisi username atau password." };
  }
  const isBareName =
    !url.hostname.includes(".") &&
    !url.hostname.startsWith("[") &&
    url.hostname !== "localhost";
  if (isBareName) return { error: "Nama domain tidak lengkap." };
  if (hostKey(url) === hostKey(new URL(appUrl))) {
    return { error: "URL ini sudah berasal dari pemendek ini." };
  }
  if (url.href.length > MAX_URL_LENGTH) {
    return { error: `URL maksimal ${MAX_URL_LENGTH} karakter.` };
  }
  return { url: url.href };
}

export function createLinkSchema(appUrl: string) {
  return z.object({
    url: z
      .string({ error: "Masukkan URL." })
      .trim()
      .min(1, { error: "Masukkan URL.", abort: true })
      .max(MAX_URL_LENGTH, {
        error: `URL maksimal ${MAX_URL_LENGTH} karakter.`,
        abort: true,
      })
      .transform((input, ctx) => {
        const result = parseUrl(input, appUrl);
        if ("url" in result) return result.url;
        ctx.addIssue({ code: "custom", message: result.error });
        return z.NEVER;
      }),
    alias: z
      .string({ error: "Alias tidak valid." })
      .trim()
      .toLowerCase()
      .refine((alias) => alias === "" || isValidCode(alias), {
        error: `Alias harus ${ALIAS_MIN}–${ALIAS_MAX} karakter: huruf, angka, - atau _.`,
      })
      .refine((alias) => !RESERVED.has(alias), {
        error: "Alias ini tidak bisa dipakai.",
      })
      .transform((alias) => alias || undefined)
      .optional(),
  });
}

/** Nomor halaman dari query string; nilai yang tidak masuk akal dianggap halaman 1. */
export function parsePage(value: string | string[] | undefined): number {
  return typeof value === "string" && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1;
}
