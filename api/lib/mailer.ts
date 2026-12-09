// Provider-agnostic transactional mailer.
//  1. RESEND_API_KEY + EMAIL_FROM: Resend HTTP API.
//  2. SMTP_HOST (+ EMAIL_FROM, optional SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE): SMTP via nodemailer.
// When neither is configured nothing is sent: a warning (never the link or token) is logged.
import { log } from "./logger";

export type MailMessage = { to: string; subject: string; text: string; html: string };
export type MailResult = "sent" | "not-configured" | "failed";

type Sender = (message: MailMessage) => Promise<MailResult>;

// Tests can swap the sender, e.g. to write the link to a temp file.
let override: Sender | null = null;
export function setMailSenderForTests(sender: Sender | null) {
  override = sender;
}

export function mailerConfigured(): boolean {
  return Boolean(process.env.EMAIL_FROM && (process.env.RESEND_API_KEY || process.env.SMTP_HOST));
}

async function sendWithResend(message: MailMessage): Promise<MailResult> {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [message.to], subject: message.subject, text: message.text, html: message.html }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    log.warn("mailer: Resend rejected the message", { status: response.status });
    return "failed";
  }
  return "sent";
}

async function sendWithSmtp(message: MailMessage): Promise<MailResult> {
  const { default: nodemailer } = await import("nodemailer");
  const port = Number(process.env.SMTP_PORT ?? 587);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS ?? "" } : undefined,
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
  });
  await transport.sendMail({ from: process.env.EMAIL_FROM, to: message.to, subject: message.subject, text: message.text, html: message.html });
  return "sent";
}

export async function sendMail(message: MailMessage): Promise<MailResult> {
  if (override) return override(message);
  if (!mailerConfigured()) {
    log.warn("mailer: email is not configured, message not sent. Set EMAIL_FROM plus RESEND_API_KEY or SMTP_HOST.", { subject: message.subject });
    return "not-configured";
  }
  try {
    return process.env.RESEND_API_KEY ? await sendWithResend(message) : await sendWithSmtp(message);
  } catch (error) {
    log.warn("mailer: sending failed", { error: error instanceof Error ? error.name : "error" });
    return "failed";
  }
}
