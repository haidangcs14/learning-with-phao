"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { AuthFormCard } from "@/components/auth/auth-form-card";
import { JoinArt, WelcomeArt } from "@/components/auth/illustrations";
import { useT } from "@/lib/i18n";

type Mode = "login" | "register";
const side = "flex items-center justify-center p-4 sm:p-6 md:absolute md:inset-y-0 md:w-1/2 md:overflow-y-auto";
// Only the form in use is visible. The other one is not merely covered by the panel (the panel's curved corner uncovers part of what lies
// under it): it fades out quickly and is hidden, and the one coming in fades in once the panel has started to slide.
const shown = (on: boolean) => `transition-[opacity,visibility] ${on ? "opacity-100 duration-500 md:delay-300 max-md:animate-modal" : "invisible opacity-0 duration-200 max-md:hidden"}`;

/** Sign-in and sign-up on one stage. The green panel covers the side that is not in use: it slides across (and its curved edge
 *  morphs) when you switch, uncovering the other form. The URL follows (/login, /register), so back and deep links work. */
export function AuthStage({ mode }: { mode: Mode }) {
  const t = useT();
  const register = mode === "register";
  const stage = useRef<HTMLDivElement>(null);
  const firstRun = useRef(true);
  useEffect(() => { // after the slide, put the cursor in the first field of the form that appeared
    if (firstRun.current) { firstRun.current = false; return; }
    const id = setTimeout(() => stage.current?.querySelector<HTMLElement>(`[data-form="${mode}"] [data-first]`)?.focus(), 500);
    return () => clearTimeout(id);
  }, [mode]);

  const copy = {
    register: { title: t("Tham gia cùng chúng tôi"), text: t("Học từ vựng, ngữ pháp và bốn kỹ năng nghe, nói, đọc, viết mỗi ngày. Tạo tài khoản để lưu tiến độ, nhận XP và lên cấp cùng bạn bè."), ask: t("Đã có tài khoản?"), to: "/login", go: t("Đăng nhập"), art: <JoinArt /> },
    login: { title: t("Chào mừng trở lại"), text: t("Đăng nhập để tiếp tục chuỗi ngày học, ôn lại flashcard và theo dõi vị trí của bạn trên bảng xếp hạng."), ask: t("Chưa có tài khoản?"), to: "/register", go: t("Đăng ký"), art: <WelcomeArt /> },
  } as const;

  return (
    <main className="flex min-h-[calc(100vh-5rem)] items-center justify-center px-3 py-4 sm:px-6">
      <div ref={stage} className="relative flex w-full max-w-5xl flex-col overflow-hidden rounded-[2rem] border-2 border-border bg-surface shadow-raised md:block md:h-[34rem]">
        <div data-form="register" inert={!register} aria-hidden={!register} className={`${side} md:left-0 ${shown(register)}`}><AuthFormCard mode="register" active={register} /></div>
        <div data-form="login" inert={register} aria-hidden={register} className={`${side} md:right-0 ${shown(!register)}`}><AuthFormCard mode="login" active={!register} /></div>

        <aside className={`relative z-10 order-first overflow-hidden bg-gradient-to-br from-primary to-primary-hover text-primary-foreground max-md:rounded-b-[2rem] md:absolute md:inset-y-0 md:left-0 md:w-1/2 md:transition-[transform,border-radius] md:duration-700 md:ease-in-out ${register ? "md:translate-x-full md:rounded-tl-[100%_100%]" : "md:rounded-br-[100%_100%]"}`}>
          {/* The green area is a quarter of an ellipse (the curve is the panel's rounded corner). On wide screens the text block is therefore
              anchored in the corner opposite to the curve, where a rectangle of 60% x 62% always lies inside the visible shape. */}
          <div className="relative grid h-full place-items-center p-6 text-center md:block md:p-0">
            {(["register", "login"] as const).map((m) => {
              const c = copy[m], on = mode === m;
              const corner = m === "register" ? "md:bottom-[6%] md:right-[6%]" : "md:left-[6%] md:top-[6%]";
              return (
                <div key={m} inert={!on} aria-hidden={!on}
                  className={`col-start-1 row-start-1 flex w-full max-w-md flex-col items-center justify-center gap-2.5 transition-opacity duration-500 md:absolute md:h-[62%] md:w-[60%] md:max-w-none ${corner} ${on ? "opacity-100 delay-300" : "pointer-events-none opacity-0"}`}>
                  <div className="hidden w-full max-w-[13rem] lg:block">{c.art}</div>
                  <h1 className="text-2xl font-bold md:text-[1.7rem] md:leading-tight">{c.title}</h1>
                  <p className="text-pretty text-sm leading-snug opacity-90">{c.text}</p>
                  <p className="mt-1 flex flex-wrap items-center justify-center gap-2 text-sm">
                    <span>{c.ask}</span>
                    <Link href={c.to} className="rounded-btn border-2 border-primary-foreground/80 px-5 py-1.5 font-bold transition hover:bg-primary-foreground hover:text-primary-hover">{c.go}</Link>
                  </p>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </main>
  );
}
