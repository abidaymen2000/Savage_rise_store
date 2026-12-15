import { AuthService, type Token } from "./api-client"
import { withApiErrors } from "./api-error"
import type { AuthTokens, PasswordReset, PasswordResetRequest, UserCreate } from "@/types/api"

export const authApi = {
  async signup(email: string, password: string, full_name: string): Promise<void> {
    const requestBody: UserCreate = { email, password, full_name }
    await withApiErrors(AuthService.signupAuthSignupPost({ requestBody }))
  },

  async login(email: string, password: string): Promise<AuthTokens> {
    const token = await withApiErrors(AuthService.loginTokenAuthTokenPost({ formData: { username: email, password } as any }))
    return token as Token as AuthTokens
  },

  async verifyEmail(token: string): Promise<AuthTokens> {
    return await withApiErrors(AuthService.verifyEmailAuthVerifyEmailPost({ token })) as AuthTokens
  },

  async forgotPassword(email: string): Promise<void> {
    const requestBody: PasswordResetRequest = { email }
    await withApiErrors(AuthService.forgotPasswordAuthForgotPasswordPost({ requestBody }))
  },

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const requestBody: PasswordReset = { token, new_password: newPassword }
    await withApiErrors(AuthService.resetPasswordAuthResetPasswordPost({ requestBody }))
  },

  async resendVerification(email: string): Promise<void> {
    const requestBody: PasswordResetRequest = { email }
    await withApiErrors(AuthService.resendVerificationAuthResendVerificationPost({ requestBody }))
  },

  async resendVerificationEmail(email: string): Promise<void> {
    return this.resendVerification(email)
  },
}

