import { eq } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import { getDb } from "@/db";
import { links } from "@/db/schema";
import { isValidCode } from "./validation";

// Tanpa 0/o dan 1/l/i supaya kode mudah dibaca dan diketik ulang.
const generateCode = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 7);
const MAX_ATTEMPTS = 5;

export class AliasTakenError extends Error {}

/** Mengembalikan false jika kode sudah dipakai; unique constraint yang menentukan. */
async function insertLink(code: string, url: string): Promise<boolean> {
  const rows = await getDb()
    .insert(links)
    .values({ code, url })
    .onConflictDoNothing({ target: links.code })
    .returning({ id: links.id });
  return rows.length === 1;
}

export async function createLink(
  input: { url: string; alias?: string },
  nextCode: () => string = generateCode,
): Promise<string> {
  if (input.alias) {
    if (await insertLink(input.alias, input.url)) return input.alias;
    throw new AliasTakenError();
  }
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const code = nextCode();
    if (await insertLink(code, input.url)) return code;
  }
  throw new Error("Gagal membuat kode unik.");
}

export async function getUrlByCode(rawCode: string): Promise<string | undefined> {
  const code = rawCode.toLowerCase();
  if (!isValidCode(code)) return undefined;
  const [link] = await getDb()
    .select({ url: links.url })
    .from(links)
    .where(eq(links.code, code))
    .limit(1);
  return link?.url;
}
