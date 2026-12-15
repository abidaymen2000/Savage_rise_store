"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAuth } from "@/contexts/AuthContext"
import { api } from "@/lib/api"

export default function VerifyEmailPage() {
  const router = useRouter()
  const { refreshUser } = useAuth()
  const [token, setToken] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const initialized = useRef(false), lock = useRef(false)
  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    const value = new URLSearchParams(location.hash.slice(1)).get("token") || new URL(location.href).searchParams.get("token")
    history.replaceState(null, "", location.pathname)
    if (value) setToken(value)
    else setError("This link is incomplete. Request a new verification email.")
  }, [])
  async function verify() {
    if (lock.current || !token) return
    lock.current = true; setBusy(true); setError("")
    try {
      const tokens = await api.verifyEmail(token)
      localStorage.setItem("savage_rise_token", tokens.access_token)
      setToken(""); await refreshUser(); router.replace("/profile")
    } catch { setError("This link is invalid, expired or already used. Request a new verification email.") }
    finally { lock.current = false; setBusy(false) }
  }
  return <main className="min-h-screen bg-background text-foreground flex items-center justify-center px-4"><section className="w-full max-w-md text-center space-y-5"><h1 className="text-3xl font-playfair">Verify your email</h1><p>Confirm your address to access your account in this store.</p><button className="bg-accent text-accent-foreground rounded-md px-5 py-3" disabled={busy || !token} onClick={() => void verify()}>{busy ? "Verifying…" : "Verify my email"}</button>{error && <p role="alert">{error}</p>}<p><Link href="/">Back to store</Link></p></section></main>
}
