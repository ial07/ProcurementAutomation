// Session Management Utilities
// Cookie-based session handling

import { cookies } from "next/headers";
import { createToken, verifyToken, type TokenPayload } from "./jwt";

const SESSION_COOKIE_NAME = "procurement_session";
const SESSION_MAX_AGE = 60 * 60 * 24; // 24 hours in seconds

export interface SessionUser {
  id: string;
  email: string;
  role: TokenPayload["role"];
  name: string;
}

/**
 * Create a new session for a user
 */
export async function createSession(user: SessionUser): Promise<void> {
  const token = await createToken({
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });
}

/**
 * Get the current session user
 */
export async function getSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const payload = await verifyToken(token);

  if (!payload) {
    return null;
  }

  return {
    id: payload.sub,
    email: payload.email,
    role: payload.role,
    name: payload.name,
  };
}

/**
 * Destroy the current session
 */
export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Refresh the session token (extends expiration)
 */
export async function refreshSession(): Promise<void> {
  const user = await getSession();
  if (user) {
    await createSession(user);
  }
}
