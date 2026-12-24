import { resendAdapter } from '@payloadcms/email-resend'

// Email goes out through Resend (https://resend.com), from an address on a
// domain verified there. Form notifications and Payload's password reset use
// it. Unset, as in local development, Payload logs emails instead.

/** Without this check an unsent email would count as sent: Payload only logs it. */
export const isEmailSetUp = () => Boolean(process.env.RESEND_API_KEY)

export function emailAdapter() {
  const { EMAIL_FROM, EMAIL_FROM_NAME, RESEND_API_KEY } = process.env
  if (!RESEND_API_KEY) return undefined
  if (!EMAIL_FROM) {
    throw new Error('Set EMAIL_FROM to an address on a domain verified in Resend.')
  }
  return resendAdapter({
    apiKey: RESEND_API_KEY,
    defaultFromAddress: EMAIL_FROM,
    defaultFromName: EMAIL_FROM_NAME || 'Website',
  })
}
