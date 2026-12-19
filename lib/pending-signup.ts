import "server-only";
// What someone typed on the sign up page, kept in a cookie while they are away
// at GitHub or Google. Read once, when they come back to /auth/callback.
import { cookies } from "next/headers";

const COOKIE = "sled_pending_signup";
const MINUTES = 15;

export type PendingSignup = { url: string; ref: string; visitor: string };

export async function savePendingSignup(pending: PendingSignup) {
  (await cookies()).set(COOKIE, JSON.stringify(pending), {
    httpOnly: true,
    sameSite: "lax", // sent when GitHub or Google sends the person back
    secure: process.env.NODE_ENV === "production",
    path: "/auth/callback",
    maxAge: MINUTES * 60,
  });
}

/** Returns what was saved and forgets it. The browser could have changed it, so check it before use. */
export async function takePendingSignup(): Promise<Partial<Record<keyof PendingSignup, unknown>>> {
  const cookieStore = await cookies();
  const saved = cookieStore.get(COOKIE)?.value;
  cookieStore.delete({ name: COOKIE, path: "/auth/callback" });
  try {
    const pending: unknown = JSON.parse(saved ?? "");
    return pending && typeof pending === "object" ? pending : {};
  } catch {
    return {};
  }
}
