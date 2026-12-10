import { randomUUID } from "node:crypto";

import { beforeAll, describe, expect, it, vi } from "vitest";

import { ADMIN_SESSION_MAX_AGE_MS, ADMIN_USERNAME, authenticateAdmin, isAdminSessionFresh } from "./admin-auth";
import { hashAdminPassword, isAdminPasswordHash, verifyAdminPassword } from "./admin-password";

describe("admin password hashing", () => {
  it("verifies the original password and rejects others", async () => {
    const password = `hash-fixture-${randomUUID()}`;
    const hash = await hashAdminPassword(password);

    expect(isAdminPasswordHash(hash)).toBe(true);
    expect(hash).not.toContain(password);
    expect(hash).not.toContain("$");
    await expect(verifyAdminPassword(password, hash)).resolves.toBe(true);
    await expect(verifyAdminPassword(`${password}-nope`, hash)).resolves.toBe(false);
  });

  it("salts every hash", async () => {
    const password = `salt-fixture-${randomUUID()}`;
    expect(await hashAdminPassword(password)).not.toBe(await hashAdminPassword(password));
  });

  it("rejects malformed stored hashes", async () => {
    await expect(verifyAdminPassword("x", "plain-text")).resolves.toBe(false);
    expect(isAdminPasswordHash("scrypt:only-salt")).toBe(false);
  });
});

const allowed = async () => true;

describe("authenticateAdmin", () => {
  let hash: string;
  let password: string;

  beforeAll(async () => {
    // Generated per run so no username/password pair is committed.
    password = `auth-fixture-${randomUUID()}`;
    hash = await hashAdminPassword(password);
  });

  it("accepts the admin username with the right password", async () => {
    await expect(authenticateAdmin({ username: ADMIN_USERNAME, password }, hash, allowed)).resolves.toBe(true);
  });

  it("rejects a wrong username, a wrong password and non-string input", async () => {
    await expect(authenticateAdmin({ username: "root", password }, hash, allowed)).resolves.toBe(false);
    await expect(authenticateAdmin({ username: ADMIN_USERNAME, password: "nope" }, hash, allowed)).resolves.toBe(false);
    await expect(authenticateAdmin({ username: [ADMIN_USERNAME], password }, hash, allowed)).resolves.toBe(false);
  });

  it("is disabled when no hash is configured", async () => {
    await expect(authenticateAdmin({ username: ADMIN_USERNAME, password }, undefined, allowed)).resolves.toBe(false);
  });

  it("refuses a caller past its cap without comparing the password", async () => {
    const refused = vi.fn().mockResolvedValue(false);

    await expect(authenticateAdmin({ username: ADMIN_USERNAME, password }, hash, refused)).resolves.toBe(false);
    expect(refused).toHaveBeenCalledOnce();
  });

  it("does not spend an attempt on input that cannot be a password", async () => {
    const mayAttempt = vi.fn().mockResolvedValue(true);

    await authenticateAdmin({ username: ADMIN_USERNAME, password: "" }, hash, mayAttempt);

    expect(mayAttempt).not.toHaveBeenCalled();
  });
});

describe("isAdminSessionFresh", () => {
  const now = new Date("2026-11-12T10:00:00Z");

  it("expires admin sessions after 8 hours", () => {
    expect(isAdminSessionFresh(now.getTime() - 60_000, now)).toBe(true);
    expect(isAdminSessionFresh(now.getTime() - ADMIN_SESSION_MAX_AGE_MS, now)).toBe(false);
    expect(isAdminSessionFresh(undefined, now)).toBe(false);
  });
});
