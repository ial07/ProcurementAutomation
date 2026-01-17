// JWT Token Utilities
// Using jose for JWT handling (Edge runtime compatible)

import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import type { UserRole } from "@/domain/entities";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "fallback-secret-change-in-production"
);

const JWT_ISSUER = "procurement-agent";
const JWT_AUDIENCE = "procurement-agent-app";

export interface TokenPayload extends JWTPayload {
  sub: string; // User ID
  email: string;
  role: UserRole;
  name: string;
}

/**
 * Create a signed JWT token
 */
export async function createToken(
  payload: Omit<TokenPayload, "iat" | "exp" | "iss" | "aud">
): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .sign(JWT_SECRET);
}

/**
 * Verify and decode a JWT token
 */
export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });
    return payload as TokenPayload;
  } catch {
    return null;
  }
}
