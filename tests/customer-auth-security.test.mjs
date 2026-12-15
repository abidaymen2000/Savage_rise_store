import test from "node:test"
import assert from "node:assert/strict"
import { api } from "../lib/api.ts"

test("customer verification posts its token in the body and accepts the typed access response", async () => {
  const original = globalThis.fetch
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(String(url).endsWith("/auth/verify-email"), true)
      assert.equal(String(url).includes("sensitive"), false)
      assert.equal(options.method, "POST")
      assert.deepEqual(JSON.parse(options.body), { token: "local-sensitive-token" })
      return Response.json({ access_token: "local-access", token_type: "bearer" })
    }
    assert.equal((await api.verifyEmail("local-sensitive-token")).access_token, "local-access")
  } finally { globalThis.fetch = original }
})
test("signup consumes generic acceptance and email changes use the dedicated password-protected contract", async () => {
  const original = globalThis.fetch
  try {
    const calls = []
    globalThis.fetch = async (url, options) => { calls.push({ url: String(url), body: JSON.parse(options.body) }); return Response.json({ message: "Generic accepted" }, { status: 202 }) }
    assert.equal(await api.signup("same@example.com", "FixturePassword123", "Test"), undefined)
    await api.changeEmail(" new@example.com ", "CurrentPassword123")
    assert.equal(calls[1].url.endsWith("/profile/change-email"), true)
    assert.deepEqual(calls[1].body, { new_email: "new@example.com", current_password: "CurrentPassword123" })
  } finally { globalThis.fetch = original }
})
