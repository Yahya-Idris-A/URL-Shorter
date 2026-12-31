export function requireEnv(name: "DATABASE_URL" | "RATE_LIMIT_SECRET"): string {
  const value = process.env[name];
  if (!value) throw new Error(`Environment variable ${name} belum diisi.`);
  return value;
}

/** Alamat dasar short link, selalu tanpa garis miring di akhir. */
export function getAppUrl(): string {
  const value = process.env.NEXT_PUBLIC_APP_URL;
  if (!value) {
    throw new Error("Environment variable NEXT_PUBLIC_APP_URL belum diisi.");
  }
  return new URL(value).origin;
}
