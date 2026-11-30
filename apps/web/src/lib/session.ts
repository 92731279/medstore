import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const COOKIE = "ms_admin";
const MAX_AGE = 60 * 60 * 8; // keep in sync with JWT_EXPIRES_IN (8h)

export async function setAdminToken(token: string) {
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: MAX_AGE,
  });
}

export async function clearAdminToken() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

/** Returns the admin JWT or redirects to the login page. */
export async function requireAdminToken() {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) redirect("/admin/login");
  return token;
}
