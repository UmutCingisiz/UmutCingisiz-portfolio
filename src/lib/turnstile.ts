import { getSiteOrigin } from "@/lib/site-url";

/**
 * Cloudflare Turnstile — sunucu tarafı siteverify.
 * @see https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
 */

export const TURNSTILE_FORM_FIELD = "cf-turnstile-response";
export const TURNSTILE_CONTACT_ACTION = "contact";

const MAX_TOKEN_LENGTH = 2048;

type TurnstileSiteverifyResponse = {
  success: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
};

export type TurnstileVerifyResult =
  | { ok: true; skipped?: boolean }
  | { ok: false; error: string };

export type TurnstileVerifyOptions = {
  expectedAction?: string;
  expectedHostnames?: readonly string[];
};

function siteKeyConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim());
}

/**
 * İzinli Turnstile frontend hostname listesi.
 * Üretimde localhost / 127.0.0.1 asla dahil edilmez.
 */
export function getExpectedTurnstileHostnames(): string[] {
  const hosts = new Set<string>();

  try {
    const originHost = new URL(getSiteOrigin()).hostname.toLowerCase();
    if (originHost) hosts.add(originHost);
  } catch {
    /* ignore malformed origin */
  }

  const extra = process.env.TURNSTILE_ALLOWED_HOSTNAMES?.trim();
  if (extra) {
    for (const part of extra.split(",")) {
      const cleaned = part.trim().toLowerCase();
      if (cleaned) hosts.add(cleaned);
    }
  }

  const vercelEnv = process.env.VERCEL_ENV?.trim();
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl && vercelEnv && vercelEnv !== "production") {
    hosts.add(vercelUrl.replace(/^https?:\/\//i, "").split("/")[0].toLowerCase());
  }

  const isProd =
    process.env.NODE_ENV === "production" || vercelEnv === "production";
  if (!isProd) {
    hosts.add("localhost");
    hosts.add("127.0.0.1");
  }

  return Array.from(hosts);
}

/**
 * Turnstile doğrulaması.
 * - Her iki anahtar yoksa (yerel geliştirme): atlanır.
 * - Yalnızca biri varsa: fail-closed.
 * - İkisi de varsa: Cloudflare siteverify → `success: true`, `action` ve `hostname` doğrulaması.
 */
export async function verifyTurnstileToken(
  token: unknown,
  remoteip?: string,
  options?: TurnstileVerifyOptions,
): Promise<TurnstileVerifyResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const hasSiteKey = siteKeyConfigured();

  if (!secret && !hasSiteKey) {
    return { ok: true, skipped: true };
  }

  if (!secret || !hasSiteKey) {
    return {
      ok: false,
      error:
        "Spam koruması yapılandırması eksik. Lütfen daha sonra tekrar dene veya e-posta ile ulaş.",
    };
  }

  if (
    typeof token !== "string" ||
    token.trim() === "" ||
    token.trim().length > MAX_TOKEN_LENGTH
  ) {
    return {
      ok: false,
      error: "Spam doğrulaması tamamlanamadı. Lütfen sayfayı yenileyip tekrar dene.",
    };
  }

  try {
    const body = new URLSearchParams({
      secret,
      response: token.trim(),
    });
    if (remoteip && remoteip !== "unknown") {
      body.set("remoteip", remoteip);
    }

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        signal: AbortSignal.timeout(5000),
      },
    );

    if (!res.ok) {
      return {
        ok: false,
        error: "Spam doğrulaması şu an yapılamıyor. Lütfen biraz sonra tekrar dene.",
      };
    }

    const data = (await res.json()) as TurnstileSiteverifyResponse;
    if (!data.success) {
      return {
        ok: false,
        error: "Spam doğrulaması başarısız. Lütfen tekrar dene.",
      };
    }

    if (options?.expectedAction && data.action !== options.expectedAction) {
      return {
        ok: false,
        error: "Spam doğrulaması başarısız. Lütfen tekrar dene.",
      };
    }

    if (options?.expectedHostnames && options.expectedHostnames.length > 0) {
      const returnedHost = data.hostname?.trim().toLowerCase();
      const allowed = new Set(
        options.expectedHostnames.map((h) => h.trim().toLowerCase()),
      );
      if (!returnedHost || !allowed.has(returnedHost)) {
        return {
          ok: false,
          error: "Spam doğrulaması başarısız. Lütfen tekrar dene.",
        };
      }
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "Spam doğrulaması şu an yapılamıyor. Lütfen biraz sonra tekrar dene.",
    };
  }
}
