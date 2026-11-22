"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AuthStage } from "@/components/auth/auth-stage";

/** /login and /register share one stage so that switching between them can slide the panel across;
 *  the other pages of this group (forgot / reset password) render as before. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const mode = pathname.startsWith("/register") ? "register" : pathname.startsWith("/login") ? "login" : null;
  return mode ? <AuthStage mode={mode} /> : <>{children}</>;
}
