import nodemailer from 'nodemailer';

export function accountMailer() {
  const {
    RESEND_API_KEY: key, AUTH_EMAIL_FROM: from, AUTH_PUBLIC_URL: publicUrl,
    AUTH_EMAIL_PROVIDER: provider = '', GMAIL_SMTP_USER: gmailUser, GMAIL_APP_PASSWORD: gmailPassword,
  } = process.env;
  const gmail = provider === 'gmail';
  if (provider && !['gmail', 'resend'].includes(provider)) return null;
  if (!publicUrl || (gmail ? !gmailUser || !gmailPassword?.replace(/\s/g, '') : !key || !from)) return null;

  let appUrl;
  try { appUrl = new URL(publicUrl); } catch { return null; }
  const loopback = ['localhost', '127.0.0.1', '[::1]'].includes(appUrl.hostname);
  if (appUrl.username || appUrl.password || appUrl.search || appUrl.hash ||
      (appUrl.protocol !== 'https:' && !(loopback && appUrl.protocol === 'http:'))) return null;

  const smtp = gmail ? nodemailer.createTransport({
    service: 'gmail',
    auth: { user: gmailUser, pass: gmailPassword.replace(/\s/g, '') },
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 8000,
  }) : null;

  return async ({ to, purpose, token }) => {
    const verify = purpose === 'verify';
    const link = new URL(appUrl);
    link.hash = new URLSearchParams({ action: purpose, token }).toString();
    const href = link.href.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
    const subject = verify ? 'Verify your Nova email' : 'Reset your Nova password';
    const instruction = verify
      ? 'Confirm your email to enter your Nova workplace. This link expires in 24 hours.'
      : 'Choose a new password for your Nova account. This link expires in 30 minutes.';
    const message = {
      subject,
      text: `${instruction}\n\n${link.href}\n\nIf you didn’t request this, you can ignore this email.`,
      html: `<div style="background:#f7f9ef;padding:32px;color:#28342a;font:16px system-ui"><strong>nova</strong><h1>${subject}</h1><p>${instruction}</p><p><a href="${href}" style="display:inline-block;padding:14px 20px;background:#49633d;color:white;border-radius:10px">${subject}</a></p><p>If you didn’t request this, you can ignore this email.</p></div>`,
    };
    if (smtp) {
      try {
        await smtp.sendMail({ ...message, from: { name: 'Nova', address: gmailUser }, to: [{ address: to }] });
      } catch (error) {
        const mailReason = error?.code === 'EAUTH' ? 'gmail_auth' : 'gmail_delivery';
        throw Object.assign(new Error('Gmail SMTP rejected the request.'), { mailReason });
      }
      return;
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ ...message, from, to: [to] }),
    });
    if (response.ok) {
      await response.body?.cancel();
      return;
    }

    // Resend errors may contain addresses or domain details. Map them to safe,
    // actionable messages instead of forwarding or logging the response body.
    const problem = await response.json().catch(() => null);
    let reason = 'provider_error';
    if (response.status === 401) reason = 'invalid_key';
    if (response.status === 403) {
      if (typeof problem?.message === 'string' && /testing emails|own email address/i.test(problem.message)) {
        reason = 'test_recipient';
      } else if (typeof problem?.message === 'string' && /domain.*verif/i.test(problem.message)) {
        reason = 'unverified_domain';
      } else {
        reason = 'sender_forbidden';
      }
    }
    if (response.status === 429) reason = 'provider_limit';
    throw Object.assign(new Error('Email provider rejected the request.'), { mailReason: reason });
  };
}
