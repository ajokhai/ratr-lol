import { cookies } from "next/headers";
import { randomUUID } from "crypto";

const COOKIE_NAME = "rmd_visitor";

/**
 * No accounts, no login — just a random id in a cookie so we can enforce
 * "one rating / one relate / one report per viewer per post" without
 * making anyone sign up to use the site.
 *
 * IMPORTANT (Next.js App Router constraint): cookies can only be *written*
 * inside a Route Handler or Server Action, never during a page render. So:
 *  - use `getOrCreateVisitorId()` only inside src/app/api/** routes
 *  - use `getVisitorId()` (read-only) inside Server Components/pages
 */
export function getVisitorId(): string | null {
  return cookies().get(COOKIE_NAME)?.value ?? null;
}

export function getOrCreateVisitorId(): string {
  const store = cookies();
  const existing = store.get(COOKIE_NAME)?.value;
  if (existing) return existing;

  const id = randomUUID();
  store.set(COOKIE_NAME, id, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });
  return id;
}
