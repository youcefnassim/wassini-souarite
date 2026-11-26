import { NextRequest, NextResponse } from "next/server";
import { createMessage } from "../../../lib/store";
import { createRateLimiter, getClientIp } from "../../../lib/rateLimit";

const contactLimiter = createRateLimiter(5, 15 * 60 * 1000);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function sendEmailNotification(params: {
  name: string;
  email: string;
  company: string;
  subject: string;
  message: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const toEmail = process.env.CONTACT_EMAIL?.trim();
  if (!apiKey || !toEmail) return;

  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() || "Portfolio Inquiries <onboarding@resend.dev>";

  const textBody = [
    `New portfolio inquiry from ${params.name}`,
    `Email: ${params.email}`,
    params.company ? `Organization: ${params.company}` : null,
    `Inquiry Type: ${params.subject}`,
    "",
    params.message,
  ]
    .filter(Boolean)
    .join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: params.email,
      subject: `[americanadz] ${params.subject} — ${params.name}`,
      text: textBody,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    console.warn(`Resend notification failed (${res.status}):`, errText.slice(0, 200));
  }
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const limit = contactLimiter.check(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many submissions. Please try again in ${limit.retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } }
    );
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  if (!raw || typeof raw !== "object") {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const body = raw as Record<string, unknown>;

  // Honeypot anti-spam field: pretend success to bots without storing
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const company = typeof body.company === "string" ? body.company.trim() : "";
  const subject = typeof body.subject === "string" ? body.subject.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!name || name.length > 120) {
    return NextResponse.json(
      { error: "Please enter your name (max 120 characters)." },
      { status: 400 }
    );
  }
  if (!EMAIL_RE.test(email) || email.length > 180) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }
  if (company.length > 120) {
    return NextResponse.json(
      { error: "Organization name is too long (max 120 characters)." },
      { status: 400 }
    );
  }
  if (!subject || subject.length > 120) {
    return NextResponse.json(
      { error: "Please select an inquiry type." },
      { status: 400 }
    );
  }
  if (message.length < 10 || message.length > 4000) {
    return NextResponse.json(
      { error: "Message must be between 10 and 4000 characters." },
      { status: 400 }
    );
  }

  contactLimiter.hit(ip);

  await createMessage({ name, email, company, subject, message });

  try {
    await sendEmailNotification({ name, email, company, subject, message });
  } catch (err) {
    console.warn("Contact email forwarding error:", err);
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}

