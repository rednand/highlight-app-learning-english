import { describe, it, expect, vi, beforeEach } from "vitest"
import { signInWithPassword } from "../app/actions/auth"

vi.mock("../app/utils/supabase/server", () => ({ createClient: vi.fn() }))
vi.mock("next/navigation", () => ({
  redirect: vi.fn((path: string) => {
    throw new Error(`REDIRECT:${path}`)
  }),
}))

import { createClient } from "../app/utils/supabase/server"

const mockCreateClient = vi.mocked(createClient)

function makeForm(email: string, password: string) {
  const form = new FormData()
  form.set("email", email)
  form.set("password", password)
  return form
}

function makeServer(error: unknown) {
  const signIn = vi.fn().mockResolvedValue({ data: {}, error })
  mockCreateClient.mockResolvedValue({ auth: { signInWithPassword: signIn } } as never)
  return signIn
}

describe("signInWithPassword", () => {
  beforeEach(() => vi.clearAllMocks())

  it("pede e-mail e senha antes de chamar o Supabase", async () => {
    const signIn = makeServer(null)
    expect(await signInWithPassword(null, makeForm("  ", "x"))).toEqual({ error: "Preencha o e-mail e a senha." })
    expect(await signInWithPassword(null, makeForm("a@b.com", ""))).toEqual({ error: "Preencha o e-mail e a senha." })
    expect(await signInWithPassword(null, new FormData())).toEqual({ error: "Preencha o e-mail e a senha." })
    expect(signIn).not.toHaveBeenCalled()
  })

  it.each([
    [{ code: "invalid_credentials" }, "E-mail ou senha incorretos."],
    [{ code: "email_not_confirmed" }, "Esta conta ainda não foi confirmada."],
    [{ code: "email_provider_disabled" }, "O login por e-mail está desligado."],
    [{ code: "over_request_rate_limit" }, "Não foi possível entrar (over_request_rate_limit)."],
    [{ message: "x" }, "Não foi possível entrar."],
  ])("explica o erro %o", async (error, message) => {
    makeServer(error)
    expect(await signInWithPassword(null, makeForm("a@b.com", "errada"))).toEqual({ error: message })
  })

  it("entra e vai para o início", async () => {
    const signIn = makeServer(null)
    await expect(signInWithPassword(null, makeForm(" a@b.com ", "certa"))).rejects.toThrow("REDIRECT:/")
    expect(signIn).toHaveBeenCalledWith({ email: "a@b.com", password: "certa" })
  })
})
