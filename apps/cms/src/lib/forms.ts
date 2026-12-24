import { createHmac } from 'crypto'
import type { Payload } from 'payload'
import type { Form, FormSubmission } from 'types'

import { isEmailSetUp } from './email'

// What app/forms/[id]/route.ts does with a submission, in order: check it,
// store it, email it.

/** Hidden on the site, so only a bot fills it in. The name matches Form.astro. */
export const TRAP_FIELD = 'leave-blank'
/** What Cloudflare Turnstile calls the field it adds to a form. */
export const TURNSTILE_FIELD = 'cf-turnstile-response'

const MINUTE = 60_000
/** One visitor can send this many, across all forms, in SENDER_WINDOW. */
export const SENDER_LIMIT = 5
const SENDER_WINDOW = 10 * MINUTE
/**
 * Past this many for one form in an hour, they're stored but not emailed. A
 * flood would otherwise use up the day's email allowance for the whole account.
 */
export const EMAILS_PER_HOUR = 30

const MAX_LENGTH = { short: 500, long: 5_000 }
const EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/

type FormField = Form['fields'][number]
type Answer = { label: string; value: string }

function checkField(field: FormField, value: string): string | undefined {
  if (!value) {
    return field.required
      ? field.type === 'checkbox'
        ? 'Please check this box.'
        : 'Please fill this in.'
      : undefined
  }
  const limit = field.type === 'textarea' ? MAX_LENGTH.long : MAX_LENGTH.short
  if (value.length > limit) return `Please keep this under ${limit} characters.`
  if (field.type === 'email' && !EMAIL.test(value)) return 'Please enter a valid email address.'
  if (field.type === 'phone' && (value.match(/\d/g) ?? []).length < 5) {
    return 'Please enter a valid phone number.'
  }
  if (field.type === 'select' && !field.options?.some((option) => option.label === value)) {
    return 'Please choose one of the options.'
  }
}

/** The form's fields against what was sent. Anything else that was sent is ignored. */
export function readAnswers(form: Pick<Form, 'fields'>, sent: URLSearchParams) {
  const answers: Answer[] = []
  const errors: Record<string, string> = {}
  let email: string | undefined
  for (const field of form.fields) {
    const id = field.id!
    // Browsers send every field except an unchecked checkbox. So any other one
    // that's missing was added after the visitor's page was built: they never
    // saw it, and it shouldn't cost a message.
    if (!sent.has(id) && field.type !== 'checkbox') continue
    const value = (sent.get(id) ?? '').trim()
    const error = checkField(field, value)
    if (error) errors[id] = error
    else if (field.type === 'checkbox')
      answers.push({ label: field.label, value: value ? 'Yes' : 'No' })
    else if (value) answers.push({ label: field.label, value })
    if (!error && value && field.type === 'email') email ??= value
  }
  const empty = !answers.some(({ value }) => value !== 'No')
  return { answers, email, empty, errors }
}

/**
 * Tells one visitor from another for a day, without storing their IP address:
 * the result can't be turned back into it without PAYLOAD_SECRET.
 */
export function senderId(headers: Headers, now = new Date()): string {
  // Vercel sets both of these itself, so a visitor can't fake them there.
  const ip =
    headers.get('x-vercel-forwarded-for') ?? headers.get('x-forwarded-for')?.split(',')[0] ?? ''
  // One IPv6 connection has a whole /64 of addresses to send from.
  const network = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip
  return createHmac('sha256', process.env.PAYLOAD_SECRET || '')
    .update(`${network.trim()}|${now.toISOString().slice(0, 10)}`)
    .digest('hex')
}

export async function hasSentTooMany(payload: Payload, sender: string): Promise<boolean> {
  const { totalDocs } = await payload.count({
    collection: 'form-submissions',
    where: {
      sender: { equals: sender },
      createdAt: { greater_than: new Date(Date.now() - SENDER_WINDOW).toISOString() },
    },
  })
  return totalDocs >= SENDER_LIMIT
}

/** Always true until TURNSTILE_SECRET_KEY is set. */
export async function passesTurnstile(payload: Payload, token: string | null): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true
  if (!token) return false
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(5_000),
    })
    return ((await res.json()) as { success?: boolean }).success === true
  } catch (err) {
    // Cloudflare being down shouldn't cost a real message. The other checks
    // still apply.
    payload.logger.error({ err }, '[forms] Could not reach Turnstile, so it was skipped.')
    return true
  }
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Emails a stored submission and records how that went. Never throws. */
export async function notify(
  payload: Payload,
  form: Form,
  submission: FormSubmission,
  replyTo?: string,
): Promise<void> {
  const record = (emailStatus: FormSubmission['emailStatus']) =>
    payload.update({ collection: 'form-submissions', id: submission.id, data: { emailStatus } })
  try {
    const to = (form.recipients ?? []).map(({ email }) => email)
    if (to.length === 0) return void (await record('noRecipients'))
    if (!isEmailSetUp()) return void (await record('notSetUp'))

    const { totalDocs } = await payload.count({
      collection: 'form-submissions',
      where: {
        form: { equals: form.id },
        createdAt: { greater_than: new Date(Date.now() - 60 * MINUTE).toISOString() },
      },
    })
    if (totalDocs > EMAILS_PER_HOUR) return void (await record('paused'))

    const rows = (submission.answers ?? []).map(({ label, value }) => ({
      label,
      value: value ?? '',
    }))
    if (submission.page) rows.push({ label: 'Sent from', value: submission.page })
    await payload.sendEmail({
      to,
      // The sender stays the site's own address: mail claiming to be from the
      // visitor's would be rejected or marked as spam.
      ...(replyTo ? { replyTo } : {}),
      subject: `${form.title}: new submission`,
      text: rows.map(({ label, value }) => `${label}:\n${value}`).join('\n\n'),
      html: rows
        .map(
          ({ label, value }) =>
            `<p><strong>${escapeHtml(label)}</strong><br>${escapeHtml(value).replace(/\r?\n/g, '<br>')}</p>`,
        )
        .join(''),
    })
    await record('sent')
  } catch (err) {
    payload.logger.error({ err }, `[forms] Submission ${submission.id} is stored but not emailed.`)
    await record('failed').catch(() => {})
  }
}
