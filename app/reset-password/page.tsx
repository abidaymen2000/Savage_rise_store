"use client"

import type React from "react"
import { Suspense, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { PasswordInput } from "@/components/ui/password-input"
import { api } from "@/lib/api"
import { useAuth } from "@/contexts/AuthContext"
import { CheckCircle2, Loader2, Lock } from "lucide-react"
import { trackEvent } from "@/lib/store-analytics"

export const dynamic = "force-dynamic"

function ResetPasswordForm() {
  const router = useRouter()
  const { logout } = useAuth()
  const [token, setToken] = useState("")
  const initialized = useRef(false)
  useEffect(() => {
    if (initialized.current) return
    initialized.current = true
    setToken(new URLSearchParams(location.hash.slice(1)).get("token") || new URL(location.href).searchParams.get("token") || "")
    history.replaceState(null, "", location.pathname)
  }, [])

  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)

    if (!token) {
      setError("This reset link is missing a token. Please request a new password reset email.")
      return
    }

    if (newPassword.length < 8 || new TextEncoder().encode(newPassword).length > 72) {
      setError("Password must contain 8 characters minimum and 72 UTF-8 bytes maximum.")
      return
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    setIsSubmitting(true)
    try {
      await api.resetPassword(token, newPassword)
      logout()
      setToken("")
      trackEvent("button_clicked", {
        metadata: {
          action: "password_reset_completed",
        },
      })
      setSuccess(true)
      setNewPassword("")
      setConfirmPassword("")
      setTimeout(() => router.push("/"), 2500)
    } catch (err) {
      trackEvent("button_clicked", {
        metadata: {
          action: "password_reset_failed",
        },
      })
      setError("Unable to reset your password. The link may be expired or already used.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-background px-4 py-12 pt-28 text-foreground">
      <Card className="mx-auto max-w-lg border-border bg-card text-foreground dark:text-white">
        <CardHeader className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent/15 text-accent">
            {success ? <CheckCircle2 className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
          </div>
          <CardTitle className="font-playfair text-2xl text-accent">
            {success ? "Password updated — please sign in again" : "Reset password"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {success ? (
            <div className="space-y-5 text-center">
              <p className="text-muted-foreground">Your password has been changed. You can sign in with your new password.</p>
              <Button asChild className="bg-accent text-accent-foreground hover:bg-accent/90">
                <Link href="/">Back to store</Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {!token && (
                <Alert className="border-red-600 bg-red-900/20">
                  <AlertDescription className="text-red-400">
                    Reset token is missing. Please use the link from your email.
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="new-password">New password</Label>
                <PasswordInput
                  id="new-password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="border-input bg-background text-foreground placeholder:text-muted-foreground"
                  minLength={8}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm password</Label>
                <PasswordInput
                  id="confirm-password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="border-input bg-background text-foreground placeholder:text-muted-foreground"
                  minLength={8}
                  required
                />
              </div>

              {error && (
                <Alert className="border-red-600 bg-red-900/20">
                  <AlertDescription className="text-red-400">{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                disabled={isSubmitting || !token}
                className="w-full bg-accent font-semibold text-accent-foreground hover:bg-accent/90"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update password"
                )}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-background pt-20 text-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  )
}


