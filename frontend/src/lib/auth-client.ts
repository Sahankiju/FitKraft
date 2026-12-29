import { createAuthClient } from "better-auth/react"
import { emailOTPClient } from "better-auth/client/plugins"
import { adminClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
    baseURL: import.meta.env.BetterAuth_Base_Url,
    plugins: [
        emailOTPClient(),
        adminClient(),
    ]
})
