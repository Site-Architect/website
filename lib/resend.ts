import { Resend } from 'resend';

let resendInstance: Resend | null = null;

function getResend(): Resend {
  if (!resendInstance) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error('Missing RESEND_API_KEY environment variable');
    }
    resendInstance = new Resend(apiKey);
  }
  return resendInstance;
}

// Lazy initialization: only create Resend instance when actually used (runtime)
// This prevents build-time errors when RESEND_API_KEY is not available
export const resend = new Proxy({}, {
  get(target, prop) {
    return getResend()[prop as keyof Resend];
  }
}) as Resend;