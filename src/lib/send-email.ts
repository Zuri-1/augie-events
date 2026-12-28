// Sends one email through Resend (https://resend.com). Server only: it reads
// the secret RESEND_API_KEY. To use another email service, change this file.

export type Email = { to: string; subject: string; text: string; html: string };

/** Emails stay off until both settings exist. */
export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

/** `key` stops Resend sending the same email twice if a request is repeated. Throws if it fails. */
export async function sendEmail({ to, subject, text, html }: Email, key: string) {
  const res = await fetch(`${process.env.RESEND_API_URL ?? "https://api.resend.com"}/emails`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": key,
    },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text, html }),
  });
  if (!res.ok) throw new Error(`Resend answered ${res.status}`);
}
