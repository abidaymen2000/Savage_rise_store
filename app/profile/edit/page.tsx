'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'
import { UserUpdate } from '@/types/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/use-toast'
import { Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { trackEvent } from '@/lib/store-analytics'

export default function EditProfilePage() {
  const { user, isAuthenticated, isLoading: authLoading, refreshUser } = useAuth()
  const { toast } = useToast()
  const router = useRouter()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && isAuthenticated && user) {
      setFullName(user.full_name || '')
      setEmail(user.email || '')
    }
  }, [user, isAuthenticated, authLoading])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAuthenticated || !user) {
      toast({
        title: 'Error',
        description: 'You must be signed in to edit your profile.',
        variant: 'destructive',
      })
      return
    }

    setIsSubmitting(true)
    setError(null)
    try {
      const updatedData: UserUpdate = {
        full_name: fullName,
      }
      const emailChanged = email.trim() !== user.email
      if (emailChanged) await api.changeEmail(email, currentPassword)
      await api.updateProfile(updatedData)
      setCurrentPassword('')
      await refreshUser() // Refresh user data in context
      toast({
        title: 'Success',
        description: emailChanged ? 'If this address can be used, check its inbox to verify it. Your current email remains unchanged until verification.' : 'Your profile has been updated successfully.',
      })
      trackEvent("button_clicked", {
        metadata: {
          action: "profile_updated",
          changed_full_name: fullName !== (user.full_name || ''),
          changed_email: email !== (user.email || ''),
        },
      })
      router.push('/profile')
    } catch (err: any) {
      trackEvent("button_clicked", {
        metadata: {
          action: "profile_update_failed",
        },
      })
      setError(err.message || 'Profile update failed.')
      toast({
        title: 'Error',
        description: err.message || 'Unable to update your profile.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-background text-foreground pt-16">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
        <p className="ml-4 text-muted-foreground">Loading profile...</p>
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-background text-foreground pt-16">
        <p className="text-red-500">You must be signed in to access this page.</p>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-background text-foreground py-12 pt-24">
      <div className="container mx-auto px-4">
        <Card className="bg-card border-border text-card-foreground max-w-lg mx-auto">
          <CardHeader>
            <CardTitle className="text-accent text-2xl">Edit profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="fullName" className="text-foreground">Full name</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="bg-background border-input text-foreground placeholder:text-muted-foreground"
                  required
                />
              </div>
              <div>
                <Label htmlFor="email" className="text-foreground">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-background border-input text-foreground placeholder:text-muted-foreground"
                  required
                />
              </div>
              {email.trim() !== user.email && <div><Label htmlFor="emailPassword">Current password to change email</Label><Input id="emailPassword" type="password" autoComplete="current-password" value={currentPassword} onChange={event => setCurrentPassword(event.target.value)} required /><p className="text-sm text-muted-foreground">Verify the new address before it replaces your current email. Verification signs out your other sessions in this store.</p></div>}
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <div className="flex gap-4">
                <Button type="submit" className="bg-accent text-accent-foreground hover:bg-accent/90" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save changes'
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push('/profile')}
                  className="border-input text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  )
}

