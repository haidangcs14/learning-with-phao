"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useShake } from "@/components/auth-card";
import { IconField } from "@/components/auth/icon-field";
import { SocialCard } from "@/components/auth/social";
import { Button } from "@/components/ui";
import { ApiError, apiFetch } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { useAuth } from "@/store/auth-store";
import type { User } from "@/types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_ERRORS: Record<string, string> = {
  oauth_not_configured: "Đăng nhập bằng mạng xã hội chưa được cấu hình trên máy chủ.",
  oauth_failed: "Đăng nhập bằng mạng xã hội thất bại. Vui lòng thử lại.",
  oauth_state: "Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.",
  oauth_email_taken: "Email này đã đăng ký bằng mật khẩu. Hãy đăng nhập bằng email và mật khẩu.",
  oauth_no_email: "Nhà cung cấp không trả về địa chỉ email.",
};
const API_ERRORS: Record<string, string> = {
  INVALID_CREDENTIALS: "Email hoặc mật khẩu không đúng.", EMAIL_TAKEN: "Email này đã được đăng ký.",
  USERNAME_TAKEN: "Tên người dùng đã tồn tại.", USER_INACTIVE: "Tài khoản đã bị khoá.", VALIDATION_ERROR: "Thông tin chưa hợp lệ.",
};

/** Sign-in or sign-up form (a floating card + the social card). Both forms live on the page at once; `active` tells which one is visible. */
export function AuthFormCard({ mode, active }: { mode: "login" | "register"; active: boolean }) {
  const t = useT();
  const router = useRouter();
  const setSession = useAuth((s) => s.setSession);
  const isLogin = mode === "login";
  const [form, setForm] = useState({ email: "", username: "", password: "", confirm: "" });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);
  const [remember, setRemember] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [shake, triggerShake, shakeDone] = useShake();

  useEffect(() => {
    const err = new URLSearchParams(window.location.search).get("error");
    if (isLogin && err && URL_ERRORS[err]) { setMessage(t(URL_ERRORS[err] as string)); triggerShake(); }
    if (isLogin) { // "remember me" also pre-fills the last used email
      try { const saved = localStorage.getItem("remember_email"); if (saved) setForm((f) => ({ ...f, email: saved })); } catch { /* storage blocked */ }
    }
  }, [isLogin, triggerShake]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const touch = (k: string) => () => setTouched((x) => ({ ...x, [k]: true }));
  const show = (field: string) => attempted || !!touched[field];

  const emailOk = EMAIL_RE.test(form.email.trim());
  const userOk = /^[A-Za-z0-9_]{3,30}$/.test(form.username);
  const lenOk = form.password.length >= 8, letterOk = /[A-Za-z]/.test(form.password), digitOk = /\d/.test(form.password);
  const matchOk = form.confirm.length > 0 && form.confirm === form.password;
  const passOk = isLogin ? form.password.length > 0 : lenOk && letterOk && digitOk;
  const allOk = emailOk && passOk && (isLogin || (userOk && matchOk));
  // the first requirement that is not met, shown right under the field
  const passHint = isLogin ? t("Vui lòng nhập mật khẩu.") : !lenOk ? t("Mật khẩu cần ít nhất 8 ký tự.") : !letterOk ? t("Mật khẩu cần ít nhất 1 chữ cái.") : t("Mật khẩu cần ít nhất 1 chữ số.");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setAttempted(true);
    if (!allOk) { triggerShake(); return; }
    setLoading(true);
    try {
      const email = form.email.trim();
      if (!isLogin) await apiFetch("/auth/register", { method: "POST", body: JSON.stringify({ email, username: form.username, password: form.password }) });
      const r = await apiFetch<{ access_token: string; user: User }>("/auth/login", {
        method: "POST", body: JSON.stringify({ email, password: form.password, remember: isLogin ? remember : true }),
      });
      try { if (isLogin && !remember) localStorage.removeItem("remember_email"); else localStorage.setItem("remember_email", email); } catch { /* ignore */ }
      setSession(r.data.access_token, r.data.user);
      router.push("/dashboard");
    } catch (err) {
      const known = err instanceof ApiError ? API_ERRORS[err.errorCode] : undefined;
      setMessage(known ? t(known) : err instanceof Error ? err.message : t("Đã có lỗi xảy ra"));
      triggerShake();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm space-y-3">
      <div onAnimationEnd={shakeDone} className={`rounded-card border border-border bg-surface p-4 shadow-raised sm:p-5 ${shake ? "animate-shake" : ""}`}>
        <h2 className="mb-3 text-center text-lg font-bold">{isLogin ? t("Đăng nhập") : t("Tạo tài khoản")}</h2>
        <form onSubmit={submit} noValidate className="space-y-2.5">
          {!isLogin && <IconField first icon="user" placeholder={t("Tên người dùng")} autoComplete="username" maxLength={30} value={form.username} onChange={set("username")} onBlur={touch("username")}
            invalid={show("username") && !userOk} hint={t("Tên người dùng gồm 3-30 ký tự (chữ, số, _).")} />}
          <IconField first={isLogin} icon="mail" type="email" placeholder="Email" autoComplete="email" value={form.email} onChange={set("email")} onBlur={touch("email")}
            invalid={show("email") && !emailOk} hint={t("Vui lòng nhập email hợp lệ.")} />
          <IconField icon="lock" type="password" placeholder={t("Mật khẩu")} autoComplete={isLogin ? "current-password" : "new-password"} value={form.password} onChange={set("password")} onBlur={touch("password")}
            invalid={show("password") && !passOk} hint={passHint} />
          {!isLogin && <IconField icon="lock" type="password" placeholder={t("Nhập lại mật khẩu")} autoComplete="new-password" value={form.confirm} onChange={set("confirm")} onBlur={touch("confirm")}
            invalid={show("confirm") && !matchOk} hint={t("Mật khẩu nhập lại chưa khớp.")} />}
          {isLogin && (
            <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 accent-primary" />{t("Ghi nhớ tài khoản")}
            </label>
          )}
          {message && <p role="alert" className="rounded-btn border border-error/40 bg-error-soft p-2.5 text-xs font-medium text-error-text">{message}</p>}
          <Button type="submit" disabled={loading} className="w-full py-2.5">{loading ? t("Đang xử lý...") : isLogin ? t("Đăng nhập") : t("Đăng ký")}</Button>
        </form>
        {isLogin && <p className="mt-3 text-center text-xs"><Link href="/forgot-password" tabIndex={active ? 0 : -1} className="font-semibold text-primary-text hover:underline">{t("Quên mật khẩu?")}</Link></p>}
        <p className="mt-2 text-center text-xs text-muted-foreground">
          {isLogin ? t("Chưa có tài khoản?") : t("Đã có tài khoản?")}{" "}
          <Link href={isLogin ? "/register" : "/login"} tabIndex={active ? 0 : -1} className="font-bold text-primary-text hover:underline">{isLogin ? t("Đăng ký") : t("Đăng nhập")}</Link>
        </p>
      </div>
      <SocialCard />
    </div>
  );
}
