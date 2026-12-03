import { NextResponse } from "next/server";

type SessionRole = "SUPER_ADMIN" | "BOOTH_OWNER" | "STUDENT";

const sessionCookie: Record<SessionRole, string> = {
  SUPER_ADMIN: "admin_session",
  BOOTH_OWNER: "booth_session",
  STUDENT: "student_session",
};

function isSessionRole(value: unknown): value is SessionRole {
  return (
    value === "SUPER_ADMIN" || value === "BOOTH_OWNER" || value === "STUDENT"
  );
}

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid request" }, { status: 400 });
  }

  const role =
    typeof payload === "object" && payload !== null && "role" in payload
      ? payload.role
      : undefined;
  if (!isSessionRole(role)) {
    return NextResponse.json({ error: "invalid role" }, { status: 400 });
  }

  const response = NextResponse.json({ ok: true });
  const cookieOptions = {
    httpOnly: true,
    maxAge: 0,
    path: "/",
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
  response.cookies.set(sessionCookie[role], "", cookieOptions);
  response.cookies.set("session", "", cookieOptions);

  return response;
}
