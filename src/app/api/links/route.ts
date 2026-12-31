import { after } from "next/server";
import { z } from "zod";
import { getAppUrl } from "@/lib/env";
import { AliasTakenError, createLink } from "@/lib/links";
import { checkRateLimit, deleteOldRateLimits, getClientIp } from "@/lib/rate-limit";
import type { CreateLinkErrors, CreateLinkResponse } from "@/lib/types";
import { createLinkSchema } from "@/lib/validation";

function fail(status: number, errors: CreateLinkErrors, headers?: HeadersInit) {
  return Response.json({ errors } satisfies CreateLinkResponse, { status, headers });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, { form: "Permintaan tidak valid." });
  }

  try {
    const appUrl = getAppUrl();
    const parsed = createLinkSchema(appUrl).safeParse(body);
    if (!parsed.success) {
      const { formErrors, fieldErrors } = z.flattenError(parsed.error);
      return fail(400, {
        url: fieldErrors.url?.[0],
        alias: fieldErrors.alias?.[0],
        form: formErrors.length ? "Permintaan tidak valid." : undefined,
      });
    }

    const limit = await checkRateLimit(getClientIp(request.headers));
    if (limit.isNewWindow) {
      after(() =>
        deleteOldRateLimits().catch((error) =>
          console.error("Gagal membersihkan rate limit", error),
        ),
      );
    }
    if (!limit.allowed) {
      return fail(
        429,
        { form: `Terlalu banyak permintaan. Coba lagi dalam ${limit.retryAfterSeconds} detik.` },
        { "Retry-After": String(limit.retryAfterSeconds) },
      );
    }

    const code = await createLink(parsed.data);
    return Response.json(
      { shortUrl: `${appUrl}/${code}`, url: parsed.data.url } satisfies CreateLinkResponse,
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof AliasTakenError) {
      return fail(409, { alias: "Alias ini sudah dipakai. Coba yang lain." });
    }
    console.error("Gagal membuat link", error);
    return fail(500, { form: "Terjadi kesalahan di server. Coba lagi sebentar lagi." });
  }
}
