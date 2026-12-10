import { verifyAdminPassword } from "./admin-password";

export const ADMIN_USERNAME = "admin";
/** Admin cookies outlive this window only as plain signed-out sessions. */
export const ADMIN_SESSION_MAX_AGE_MS = 8 * 60 * 60 * 1000;

export type AdminCredentials = { username: unknown; password: unknown };

/**
 * True only for the admin username + password matching ADMIN_PASSWORD_HASH; disabled when no hash is set.
 * `mayAttempt` is asked before the password is compared, so a caller past its cap learns nothing from a guess.
 */
export async function authenticateAdmin(
  { username, password }: AdminCredentials,
  passwordHash: string | undefined,
  mayAttempt: () => Promise<boolean>,
): Promise<boolean> {
  if (!passwordHash) return false;
  if (typeof username !== "string" || typeof password !== "string" || password.length === 0) return false;
  if (!(await mayAttempt())) return false;
  const passwordMatches = await verifyAdminPassword(password, passwordHash);
  return username === ADMIN_USERNAME && passwordMatches;
}

export function isAdminSessionFresh(issuedAtMs: unknown, now: Date = new Date()): boolean {
  return typeof issuedAtMs === "number" && now.getTime() - issuedAtMs < ADMIN_SESSION_MAX_AGE_MS;
}
