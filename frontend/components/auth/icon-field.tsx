"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n";

const PATHS = {
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
} as const;

/** Filled input with an icon on the left (and a show/hide switch for passwords). The error text sits right below. */
export function IconField({ icon, value, onChange, onBlur, placeholder, type = "text", autoComplete, invalid, hint, maxLength, first }: {
  icon: keyof typeof PATHS; value: string; onChange: (v: string) => void; onBlur?: () => void; placeholder: string; type?: "text" | "email" | "password";
  autoComplete?: string; invalid?: boolean; hint?: string; maxLength?: number; first?: boolean;
}) {
  const t = useT();
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className="relative">
        <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{PATHS[icon]}</svg>
        <input data-first={first ? "" : undefined} type={type === "password" && show ? "text" : type} value={value} placeholder={placeholder} autoComplete={autoComplete} maxLength={maxLength ?? 128}
          aria-invalid={invalid} aria-label={placeholder} onChange={(e) => onChange(e.target.value)} onBlur={onBlur}
          className={`w-full rounded-btn border-2 bg-surface-secondary py-2.5 pl-10 text-sm text-foreground placeholder:text-muted-foreground transition hover:border-primary/40 focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-ring/30 ${type === "password" ? "pr-14" : "pr-3"} ${invalid ? "border-error" : "border-transparent"}`} />
        {type === "password" && (
          <button type="button" onClick={() => setShow(!show)} aria-pressed={show} aria-label={show ? t("Ẩn mật khẩu") : t("Hiện mật khẩu")}
            className="absolute inset-y-0 right-1.5 my-auto h-7 rounded px-2 text-xs font-semibold text-muted-foreground hover:bg-surface">{show ? t("Ẩn") : t("Hiện")}</button>
        )}
      </div>
      {invalid && hint && <p className="mt-1 pl-1 text-xs font-medium text-error-text" role="alert">{hint}</p>}
    </div>
  );
}
