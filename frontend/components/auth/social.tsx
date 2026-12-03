"use client";

import { API_URL } from "@/lib/api";
import { useT } from "@/lib/i18n";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.7-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.7-.4-3.9z" />
    </svg>
  );
}
export function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path fill="#1877F2" d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.25h3.33l-.53 3.49h-2.8V24C19.62 23.1 24 18.1 24 12.07z" />
    </svg>
  );
}

/** The floating card of social sign-in buttons under the form. */
export function SocialCard() {
  const t = useT();
  const go = (provider: "google" | "facebook") => { window.location.href = `${API_URL}/auth/${provider}/login`; }; // full-page redirect: the secrets stay on the server
  const btn = "flex h-10 w-10 items-center justify-center rounded-btn border border-border bg-surface shadow-sm hover:border-primary/60 hover:bg-surface-secondary";
  return (
    <div className="rounded-card border border-border bg-surface px-4 py-3 shadow-raised">
      <p className="mb-2 text-center text-xs text-muted-foreground">{t("Hoặc tiếp tục với")}</p>
      <div className="flex justify-center gap-3">
        <button type="button" className={btn} onClick={() => go("google")} aria-label={t("Tiếp tục với {name}", { name: "Google" })} title="Google"><GoogleIcon /></button>
        <button type="button" className={btn} onClick={() => go("facebook")} aria-label={t("Tiếp tục với {name}", { name: "Facebook" })} title="Facebook"><FacebookIcon /></button>
      </div>
    </div>
  );
}
