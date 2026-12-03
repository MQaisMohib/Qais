export async function sendQaisEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { skipped: true };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Qais <onboarding@resend.dev>",
        to: [to],
        subject,
        html,
      }),
    });
    const result = await res.json().catch(() => null);
    return { ok: res.ok, result };
  } catch (err) {
    console.error("Resend email error:", err);
    return { ok: false };
  }
}
