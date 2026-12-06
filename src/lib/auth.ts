import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

function getSecret() {
  const value = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production" && (!value || value.length < 32)) {
    throw new Error(
      "JWT_SECRET must be set to at least 32 characters in production",
    );
  }
  return new TextEncoder().encode(value || "dev-secret");
}

export type Session = {
  role: "SUPER_ADMIN" | "BOOTH_OWNER" | "STUDENT";
  id?: string;
  username: string;
  boothName?: string;
  boothSlug?: string;
  studentId?: string;
  fullName?: string;
  classroom?: string;
};

function cookieName(role: Session["role"]) {
  if (role === "SUPER_ADMIN") return "admin_session";
  if (role === "BOOTH_OWNER") return "booth_session";
  return "student_session";
}

export async function setSession(s: Session) {
  const token = await new SignJWT(s)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("12h")
    .sign(getSecret());
  (await cookies()).set(cookieName(s.role), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 43200,
    path: "/",
  });
}
export async function session(
  expectedRole?: Session["role"],
): Promise<Session | null> {
  const cookieStore = await cookies();
  const names = expectedRole
    ? [cookieName(expectedRole), "session"]
    : ["student_session", "booth_session", "admin_session", "session"];
  for (const name of names) {
    const token = cookieStore.get(name)?.value;
    if (!token) continue;
    const secret = getSecret();
    try {
      const current = (await jwtVerify(token, secret))
        .payload as unknown as Session;
      if (!expectedRole || current.role === expectedRole) return current;
    } catch {
      continue;
    }
  }
  return null;
}
