"use client"
import { useEffect } from "react"
import Link from "next/link"
export default function LegacyVerificationReturn() {
  useEffect(() => { history.replaceState(null, "", location.pathname) }, [])
  return <main className="min-h-screen flex flex-col items-center justify-center gap-4"><h1>Sign in again</h1><p>This verification return link is no longer supported. Request a new email or sign in to your account.</p><Link href="/">Back to store</Link></main>
}
