import { afterEach, describe, expect, test, vi } from "vitest";

import {
  getExpectedTurnstileHostnames,
  TURNSTILE_CONTACT_ACTION,
  verifyTurnstileToken,
} from "@/lib/turnstile";

describe("verifyTurnstileToken", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test("skips when neither site key nor secret is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    const result = await verifyTurnstileToken(undefined);
    expect(result).toEqual({ ok: true, skipped: true });
  });

  test("fail-closed when site key is set but secret is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "pk_test");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    const result = await verifyTurnstileToken("token");
    expect(result.ok).toBe(false);
  });

  test("fail-closed when secret is set but site key is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "sk_test");
    const result = await verifyTurnstileToken("token");
    expect(result.ok).toBe(false);
  });

  test("rejects missing or oversized token when both keys are configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "pk_test");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "sk_test");
    expect((await verifyTurnstileToken("")).ok).toBe(false);
    expect((await verifyTurnstileToken("x".repeat(2049))).ok).toBe(false);
  });

  test("accepts when siteverify returns success with matching action and hostname", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "pk_test");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "sk_test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          success: true,
          action: TURNSTILE_CONTACT_ACTION,
          hostname: "umutcingisiz.com",
        }),
      })),
    );

    const result = await verifyTurnstileToken("good-token", "1.2.3.4", {
      expectedAction: TURNSTILE_CONTACT_ACTION,
      expectedHostnames: ["umutcingisiz.com"],
    });
    expect(result).toEqual({ ok: true });
  });

  test("rejects action or hostname mismatch", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "pk_test");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "sk_test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          success: true,
          action: "wrong-action",
          hostname: "umutcingisiz.com",
        }),
      })),
    );

    expect(
      (
        await verifyTurnstileToken("good-token", "1.2.3.4", {
          expectedAction: TURNSTILE_CONTACT_ACTION,
          expectedHostnames: ["umutcingisiz.com"],
        })
      ).ok,
    ).toBe(false);

    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          success: true,
          action: TURNSTILE_CONTACT_ACTION,
          hostname: "evil.example.com",
        }),
      })),
    );

    expect(
      (
        await verifyTurnstileToken("good-token", "1.2.3.4", {
          expectedAction: TURNSTILE_CONTACT_ACTION,
          expectedHostnames: ["umutcingisiz.com"],
        })
      ).ok,
    ).toBe(false);
  });

  test("rejects when siteverify returns success: false", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "pk_test");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "sk_test");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          success: false,
          "error-codes": ["invalid-input-response"],
        }),
      })),
    );

    const result = await verifyTurnstileToken("bad-token");
    expect(result.ok).toBe(false);
  });

  test("production hostname allowlist excludes localhost", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://umutcingisiz.com");

    const hosts = getExpectedTurnstileHostnames();
    expect(hosts).toContain("umutcingisiz.com");
    expect(hosts).not.toContain("localhost");
    expect(hosts).not.toContain("127.0.0.1");
  });
});
