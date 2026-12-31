export type CreateLinkErrors = { url?: string; alias?: string; form?: string };

export type CreatedLink = { shortUrl: string; url: string };

export type CreateLinkResponse = CreatedLink | { errors: CreateLinkErrors };
