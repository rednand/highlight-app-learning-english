"use server"

import { redirect } from "next/navigation"
import { createClient } from "../utils/supabase/server"

export type PasswordSignInResult = { error: string } | null

function signInErrorMessage(code: string | undefined): string {
  if (code === "invalid_credentials") return "E-mail ou senha incorretos."
  if (code === "email_not_confirmed") return "Esta conta ainda não foi confirmada."
  if (code === "email_provider_disabled") return "O login por e-mail está desligado."
  return `Não foi possível entrar${code ? ` (${code})` : ""}.`
}

/**
 * Entrar com e-mail e senha. Só serve para contas criadas no painel do
 * Supabase (por exemplo, a conta de revisão do Google Play): o app não tem
 * cadastro por e-mail, então ninguém cria conta por aqui.
 */
export async function signInWithPassword(
  _prev: PasswordSignInResult,
  formData: FormData,
): Promise<PasswordSignInResult> {
  const email = String(formData.get("email") ?? "").trim()
  const password = String(formData.get("password") ?? "")
  if (!email || !password) return { error: "Preencha o e-mail e a senha." }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: signInErrorMessage(error.code) }
  redirect("/")
}
