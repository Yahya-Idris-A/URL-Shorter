import { describe, expect, it } from "vitest";
import { createLinkSchema, parsePage } from "@/lib/validation";

const schema = createLinkSchema("https://pendek.id");
const parse = (url: unknown, alias?: unknown) => schema.safeParse({ url, alias });

describe("url", () => {
  it.each([
    ["https://contoh.com/a?b=c#d", "https://contoh.com/a?b=c#d"],
    ["  http://contoh.com  ", "http://contoh.com/"],
    ["contoh.com/halaman", "https://contoh.com/halaman"],
    ["https://contoh.com/kopi susu/é", "https://contoh.com/kopi%20susu/%C3%A9"],
    ["http://localhost:8080/x", "http://localhost:8080/x"],
    ["https://pendek.id.contoh.com/", "https://pendek.id.contoh.com/"],
  ])("menerima %s", (input, expected) => {
    expect(parse(input).data?.url).toBe(expected);
  });

  it.each([
    "",
    "   ",
    undefined,
    42,
    "javascript:alert(1)",
    "data:text/html,hai",
    "ftp://contoh.com",
    "https://",
    "asdf",
    "https://user:pass@contoh.com",
    "https://pendek.id/abc",
    "HTTPS://PENDEK.ID./abc",
    `https://contoh.com/${"a".repeat(2048)}`,
    `https://contoh.com/${"é".repeat(1000)}`,
  ])("menolak %s", (input) => {
    expect(parse(input).success).toBe(false);
  });
});

describe("alias", () => {
  const url = "https://contoh.com";

  it.each([
    ["Promo-Saya_1", "promo-saya_1"],
    ["  abc ", "abc"],
    ["a".repeat(32), "a".repeat(32)],
    ["", undefined],
    [undefined, undefined],
  ])("menerima %s", (input, expected) => {
    const result = parse(url, input);
    expect(result.success).toBe(true);
    expect(result.data?.alias).toBe(expected);
  });

  it.each(["ab", "a".repeat(33), "a b c", "a/b", "kopi.susu", "kafé", "API", "_next", 123])(
    "menolak %s",
    (input) => {
      expect(parse(url, input).success).toBe(false);
    },
  );
});

it.each([
  ["3", 3],
  [undefined, 1],
  ["0", 1],
  ["-1", 1],
  ["1.5", 1],
  ["abc", 1],
  ["99999999999", 1],
  [["2", "3"], 1],
])("parsePage(%s) menghasilkan %s", (input, expected) => {
  expect(parsePage(input)).toBe(expected);
});
