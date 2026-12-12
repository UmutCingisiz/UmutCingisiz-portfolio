"use server";

import { createHash } from "crypto";
import { headers } from "next/headers";
import { Resend } from "resend";

import {
  countContactSubmissions24h,
  logContactSubmissionGuard,
} from "@/lib/contact-guard";
import {
  CONTACT_MAX_PER_DAY_PER_EMAIL,
  decideContactRateLimit,
} from "@/lib/contact-rate-limit";
import {
  parseContactFormFields,
  type ContactFieldErrors,
} from "@/lib/contact-schema";
import { logPortfolioError, logPortfolioEvent } from "@/lib/observability";
import {
  getExpectedTurnstileHostnames,
  TURNSTILE_CONTACT_ACTION,
  TURNSTILE_FORM_FIELD,
  verifyTurnstileToken,
} from "@/lib/turnstile";
import { siteConfig } from "@/lib/site-config";

export type ContactFormState =
  | {
      ok: false;
      error: string;
      fieldErrors?: ContactFieldErrors;
    }
  /** Honeypot: istemci pending bitsin; mail/DB yok, sahte redirect yok */
  | { success: true }
  | null;

function normalizeEmail(e: string) {
  return e.trim().toLowerCase();
}

function hashKey(value: string) {
  return createHash("sha256").update(value).digest("hex").slice(0, 24);
}

async function getClientIp() {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  const real = h.get("x-real-ip")?.trim();
  return forwarded || real || "unknown";
}

export async function submitContactForm(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const trap = formData.get("_company_website_trap");
  if (typeof trap === "string" && trap.trim() !== "") {
    return { success: true };
  }

  const parsed = parseContactFormFields({
    name: formData.get("name"),
    email: formData.get("email"),
    message: formData.get("message"),
  });

  if (!parsed.ok) {
    return {
      ok: false,
      error: parsed.error,
      fieldErrors: parsed.fieldErrors,
    };
  }

  const e2eMock = process.env.CONTACT_E2E_MOCK === "1";
  const emailNorm = normalizeEmail(parsed.data.email);

  // Playwright-only paths — never enabled in production.
  if (e2eMock) {
    if (emailNorm.includes("rate-limit@")) {
      return {
        ok: false,
        error: `Bu e-postadan 24 saat içinde en fazla ${CONTACT_MAX_PER_DAY_PER_EMAIL} mesaj gönderilebilir.`,
      };
    }
    if (emailNorm.includes("send-fail@")) {
      return {
        ok: false,
        error: "Mesaj şimdilik gönderilemedi. Lütfen biraz sonra tekrar dene.",
      };
    }
    logPortfolioEvent("contact.sent", { e2eMock: true });
    return { success: true };
  }

  const remoteip = await getClientIp();
  const captcha = await verifyTurnstileToken(
    formData.get(TURNSTILE_FORM_FIELD),
    remoteip,
    {
      expectedAction: TURNSTILE_CONTACT_ACTION,
      expectedHostnames: getExpectedTurnstileHostnames(),
    },
  );
  if (!captcha.ok) {
    logPortfolioEvent("contact.turnstile_failed");
    return { ok: false, error: captcha.error };
  }

  const emailKey = `email:${emailNorm}`;
  const ipKey = `ip:${hashKey(remoteip)}`;

  let emailPrior = 0;
  let ipPrior = 0;
  let guardFailed = false;
  try {
    [emailPrior, ipPrior] = await Promise.all([
      countContactSubmissions24h(emailKey),
      countContactSubmissions24h(ipKey),
    ]);
  } catch (error) {
    // Fail-closed: never treat a guard outage as "zero prior sends".
    logPortfolioError("contact.rate_limit_guard_failed", error);
    guardFailed = true;
  }

  const rateDecision = decideContactRateLimit({
    guardFailed,
    emailPrior,
    ipPrior,
  });
  if (!rateDecision.ok) {
    if (rateDecision.dimension === "email" || rateDecision.dimension === "ip") {
      logPortfolioEvent("contact.rate_limited", {
        dimension: rateDecision.dimension,
      });
    }
    return { ok: false, error: rateDecision.error };
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    logPortfolioEvent("contact.service_unconfigured", { missing: "RESEND_API_KEY" });
    return {
      ok: false,
      error:
        "İletişim servisi şu an etkin değil. Lütfen e-posta bağlantısını kullanarak ulaş.",
    };
  }

  const notifyTo =
    process.env.CONTACT_NOTIFY_EMAIL?.trim() ?? siteConfig.email;
  const from = process.env.CONTACT_FROM_EMAIL?.trim();
  if (!from) {
    logPortfolioEvent("contact.service_unconfigured", { missing: "CONTACT_FROM_EMAIL" });
    return {
      ok: false,
      error:
        "İletişim servisi ayarları tamamlanmadı. Lütfen daha sonra tekrar dene.",
    };
  }

  const subject = `[Portfolyo] ${parsed.data.name} — iletişim`;
  const text =[
    `İsim: ${parsed.data.name}`,
    `E-posta: ${parsed.data.email}`,
    "",
    parsed.data.message,
  ].join("\n");

  try {
    const resend = new Resend(apiKey);
    const { error: sendError } = await resend.emails.send({
      from,
      to: notifyTo,
      replyTo: parsed.data.email,
      subject,
      text,
    });
    if (sendError) {
      logPortfolioError("contact.send_failed", sendError);
      return {
        ok: false,
        error: "Mesaj şimdilik gönderilemedi. Lütfen biraz sonra tekrar dene.",
      };
    }
  } catch (error) {
    logPortfolioError("contact.send_failed", error);
    return {
      ok: false,
      error: "Mesaj şimdilik gönderilemedi. Lütfen biraz sonra tekrar dene.",
    };
  }

  // Başarılı gönderimden sonra log atılamazsa sessizce devam et
  await Promise.all([
    logContactSubmissionGuard(emailKey),
    logContactSubmissionGuard(ipKey),
  ]).catch((error) => {
    logPortfolioError("contact.rate_limit_guard_failed", error, { phase: "write" });
  });
  logPortfolioEvent("contact.sent");
  return { success: true };
}