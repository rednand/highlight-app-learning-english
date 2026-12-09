"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../utils/supabase/client";
import Image from "next/image";
import { signInWithPassword } from "../actions/auth";

export default function LoginClient() {
  const router = useRouter();
  const [showEmail, setShowEmail] = useState(false);
  const [state, formAction, signingIn] = useActionState(signInWithPassword, null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) router.push("/");
    });
  }, [router]);

  const handleLogin = async () => {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  };

  return (
    <div className="min-h-screen bg-page flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 mb-10 justify-center">
          <Image
            src="/highlight-icon.png"
            alt="Highlight"
            width={32}
            height={32}
            className="rounded-lg"
          />
          <span className="font-bold text-white tracking-tight text-lg">
            Highlight
          </span>
        </div>

        <div className="bg-sunken border border-white/5 rounded-2xl p-8">
          <h1 className="text-xl font-bold text-white mb-1">Entrar</h1>
          <p className="text-fg-subtle text-sm mb-8">
            Aprenda inglês com filmes, séries, músicas e livros.
          </p>

          <button
            onClick={handleLogin}
            className="flex items-center justify-center gap-3 w-full bg-white hover:bg-fg-soft text-black font-semibold text-sm py-3 px-4 rounded-full transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Continuar com Google
          </button>

          {showEmail ? (
            <form action={formAction} className="mt-6 space-y-3">
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="E-mail"
                className="w-full bg-page border border-line rounded-full px-4 py-2.5 text-sm text-white placeholder:text-fg-faint outline-none focus:border-brand/50 transition-colors"
              />
              <input
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="Senha"
                className="w-full bg-page border border-line rounded-full px-4 py-2.5 text-sm text-white placeholder:text-fg-faint outline-none focus:border-brand/50 transition-colors"
              />
              {state?.error && <p className="text-xs text-note-red">{state.error}</p>}
              <button
                type="submit"
                disabled={signingIn}
                className="w-full bg-raised hover:bg-raised-strong disabled:opacity-40 border border-line text-white font-semibold text-sm py-3 rounded-full transition-colors"
              >
                {signingIn ? "Entrando…" : "Entrar"}
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setShowEmail(true)}
              className="mt-6 w-full text-center text-xs text-fg-dim hover:text-white transition-colors"
            >
              Entrar com e-mail e senha
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
