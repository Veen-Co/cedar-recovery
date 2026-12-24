import { randomBytes } from 'crypto'
import { getPayload, Payload } from 'payload'
import config from '@/payload.config'
import type { Form, User } from 'types'
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'

import { POST } from '@/app/forms/[id]/route'
import { emailAdapter } from '@/lib/email'
import { EMAILS_PER_HOUR, SENDER_LIMIT, senderId, TRAP_FIELD } from '@/lib/forms'
import { assertSafeTestDatabase } from '../helpers/seedUser'

const stamp = Date.now()
let payload: Payload
let form: Form
let visitor = 0
const formIds: number[] = []
const sendEmail = vi.fn()

const createForm = async (extra: Record<string, unknown> = {}) => {
  const doc = await payload.create({
    collection: 'forms',
    data: {
      title: `Contact ${stamp}`,
      fields: [
        { label: 'Name', type: 'text', required: true },
        { label: 'Email', type: 'email', required: true },
        { label: 'Phone', type: 'phone' },
        { label: 'Topic', type: 'select', options: [{ label: 'Sales' }, { label: 'Support' }] },
        { label: 'Message', type: 'textarea' },
        { label: 'I agree', type: 'checkbox', required: true },
      ],
      submitLabel: 'Send',
      confirmation: 'Thank you',
      recipients: [{ email: 'owner@example.test' }],
      _status: 'published',
      ...extra,
    } as never,
  })
  formIds.push(doc.id)
  return doc
}

const valid = { Name: 'Ann', Email: 'ann@example.test', 'I agree': 'yes' }

/** Sends answers by label. Each call is a new visitor unless `ip` says otherwise. */
const send = async (
  answers: Record<string, string>,
  { accept = 'application/json', ip = `10.0.0.${visitor++}`, to = form, type = '' } = {},
) => {
  const body = new URLSearchParams()
  for (const [label, value] of Object.entries(answers)) {
    body.set(to.fields.find((field) => field.label === label)?.id ?? label, value)
  }
  const res = await POST(
    new Request(`http://localhost:3000/forms/${to.id}`, {
      method: 'POST',
      body: body.toString(),
      headers: {
        accept,
        'content-type': type || 'application/x-www-form-urlencoded',
        'x-forwarded-for': ip,
      },
    }),
    { params: Promise.resolve({ id: String(to.id) }) },
  )
  return res
}
const errorsOf = async (res: Response) => {
  const { errors = {} } = (await res.json()) as { errors?: Record<string, string> }
  return Object.keys(errors).map((id) => form.fields.find((field) => field.id === id)?.label)
}
const stored = async (id = form.id) =>
  (
    await payload.find({
      collection: 'form-submissions',
      where: { form: { equals: id } },
      pagination: false,
      depth: 0,
    })
  ).docs

beforeAll(async () => {
  assertSafeTestDatabase()
  payload = await getPayload({ config: await config })
  payload.sendEmail = sendEmail
})

beforeEach(async () => {
  sendEmail.mockReset().mockResolvedValue({ id: 'x' })
  vi.stubEnv('RESEND_API_KEY', randomBytes(8).toString('hex'))
  vi.stubEnv('TURNSTILE_SECRET_KEY', '')
  form = await createForm()
})

afterAll(async () => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  await payload.delete({ collection: 'form-submissions', where: { form: { in: formIds } } })
  await payload.delete({ collection: 'forms', where: { id: { in: formIds } } })
})

describe('sending a form', () => {
  it('stores the answers, emails them, and shows the confirmation', async () => {
    const res = await send({ ...valid, Message: '<b>Hi</b>\nthere', page: '/contact' })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ message: 'Thank you' })

    const [submission] = await stored()
    expect(submission).toMatchObject({
      formTitle: form.title,
      from: 'ann@example.test',
      page: '/contact',
      emailStatus: 'sent',
    })
    expect(submission.answers?.map(({ label, value }) => [label, value])).toEqual([
      ['Name', 'Ann'],
      ['Email', 'ann@example.test'],
      ['Message', '<b>Hi</b>\nthere'],
      ['I agree', 'Yes'],
    ])
    expect(sendEmail).toHaveBeenCalledOnce()
    const email = sendEmail.mock.calls[0][0]
    expect(email).toMatchObject({ to: ['owner@example.test'], replyTo: 'ann@example.test' })
    expect(email.from).toBeUndefined()
    expect(email.html).toContain('&lt;b&gt;Hi&lt;/b&gt;<br>there')
  })

  it('says which answers need fixing, and stores nothing', async () => {
    const bad = {
      Name: ' ',
      Email: 'ann@example.test\nBcc: x@example.test',
      Phone: 'abc',
      Topic: 'Other',
      Message: 'x'.repeat(5_001),
    }
    const res = await send(bad)
    expect(res.status).toBe(400)
    expect(await errorsOf(res)).toEqual(['Name', 'Email', 'Phone', 'Topic', 'Message', 'I agree'])
    expect(await stored()).toHaveLength(0)
  })

  it('does not hold a field the visitor never saw against them', async () => {
    const { Name: _, ...withoutName } = valid
    expect((await send(withoutName)).status).toBe(200)
  })

  it('refuses a form that is a draft, missing, or sent nothing', async () => {
    const draft = await createForm({ _status: 'draft' })
    expect((await send(valid, { to: draft })).status).toBe(404)
    expect((await send(valid, { to: { ...form, id: 0 } })).status).toBe(404)
    const optional = await createForm({ fields: [{ label: 'Name', type: 'text' }] })
    expect((await send({}, { to: optional })).status).toBe(400)
    expect((await send(valid, { type: 'application/json' })).status).toBe(415)
  })

  it('answers in plain text when the script did not run', async () => {
    const res = await send(valid, { accept: 'text/html' })
    expect(res.headers.get('content-type')).toContain('text/plain')
    expect(await res.text()).toBe('Thank you')
  })
})

describe('spam protection', () => {
  it('drops what fills in the trap, without saying so', async () => {
    const res = await send({ ...valid, [TRAP_FIELD]: 'x' })
    expect(res.status).toBe(200)
    expect(await stored()).toHaveLength(0)
  })

  it('stops a visitor who keeps sending, but not others', async () => {
    const ip = `192.0.2.${stamp % 250}`
    for (let i = 0; i < SENDER_LIMIT; i++) expect((await send(valid, { ip })).status).toBe(200)
    expect((await send(valid, { ip })).status).toBe(429)
    expect((await send(valid)).status).toBe(200)
  })

  it('keeps no IP address, and treats one IPv6 connection as one visitor', async () => {
    const id = (ip: string) => senderId(new Headers({ 'x-forwarded-for': ip }))
    expect(id('192.0.2.1')).not.toContain('192')
    expect(id('192.0.2.1')).not.toBe(id('192.0.2.2'))
    expect(id('2001:db8:1:2:aaaa::1')).toBe(id('2001:db8:1:2:bbbb::9'))
  })

  it('stores a flood but stops emailing it', async () => {
    for (let i = 0; i < EMAILS_PER_HOUR; i++) {
      await payload.create({ collection: 'form-submissions', data: { form: form.id } })
    }
    expect((await send(valid)).status).toBe(200)
    expect(sendEmail).not.toHaveBeenCalled()
    expect((await stored()).some(({ emailStatus }) => emailStatus === 'paused')).toBe(true)
  })

  it('asks Turnstile when it is set up', async () => {
    vi.stubEnv('TURNSTILE_SECRET_KEY', randomBytes(8).toString('hex'))
    expect((await send(valid)).status).toBe(400)
    const verify = vi.fn(async () => Response.json({ success: false }))
    vi.stubGlobal('fetch', verify)
    const token = { 'cf-turnstile-response': 'token' }
    expect((await send({ ...valid, ...token })).status).toBe(400)
    verify.mockResolvedValue(Response.json({ success: true }))
    expect((await send({ ...valid, ...token })).status).toBe(200)
    verify.mockRejectedValue(new Error('down'))
    expect((await send({ ...valid, ...token })).status).toBe(200)
    vi.unstubAllGlobals()
  })
})

describe('email', () => {
  it('keeps a submission whose email fails', async () => {
    sendEmail.mockRejectedValue(new Error('quota'))
    expect((await send(valid)).status).toBe(200)
    expect((await stored())[0].emailStatus).toBe('failed')
  })

  it('says so when there is nobody to email or no way to', async () => {
    const quiet = await createForm({ recipients: [] })
    await send({ Name: 'Ann', Email: 'ann@example.test', 'I agree': 'yes' }, { to: quiet })
    expect((await stored(quiet.id))[0].emailStatus).toBe('noRecipients')
    vi.stubEnv('RESEND_API_KEY', '')
    await send(valid)
    expect((await stored())[0].emailStatus).toBe('notSetUp')
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('refuses to start with a key but no sender address', () => {
    vi.stubEnv('EMAIL_FROM', '')
    expect(() => emailAdapter()).toThrow(/EMAIL_FROM/)
    vi.stubEnv('EMAIL_FROM', 'forms@example.test')
    expect(emailAdapter()).toBeTypeOf('function')
    vi.stubEnv('RESEND_API_KEY', '')
    expect(emailAdapter()).toBeUndefined()
  })
})

describe('who sees what', () => {
  const as = (role: User['role']) => ({
    user: { id: 1, role, collection: 'users' } as never,
    overrideAccess: false as const,
  })

  it('hides recipients from the public and contributors', async () => {
    const read = (options: object) =>
      payload.findByID({ collection: 'forms', id: form.id, ...options })
    expect((await read({ overrideAccess: false })).recipients ?? []).toEqual([])
    expect((await read(as('contributor'))).recipients ?? []).toEqual([])
    expect((await read(as('editor'))).recipients).toHaveLength(1)
    // Nor can they be guessed by filtering on them.
    await expect(
      payload.find({
        collection: 'forms',
        where: { 'recipients.email': { equals: 'owner@example.test' } },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  it('keeps recipients as they were when a contributor edits the form', async () => {
    await payload.update({
      collection: 'forms',
      id: form.id,
      draft: true,
      data: { title: 'Edited', recipients: [{ email: 'contributor@example.test' }] },
      ...as('contributor'),
    })
    const draft = await payload.findByID({ collection: 'forms', id: form.id, draft: true })
    expect(draft.title).toBe('Edited')
    expect(draft.recipients?.map(({ email }) => email)).toEqual(['owner@example.test'])
  })

  it('lets only editors and admins read submissions, and nobody add or change them', async () => {
    await send(valid)
    const [{ id }] = await stored()
    const find = (options: object) =>
      payload.find({ collection: 'form-submissions', where: { id: { equals: id } }, ...options })
    await expect(find({ overrideAccess: false })).rejects.toThrow()
    await expect(find(as('contributor'))).rejects.toThrow()
    const { docs } = await find(as('editor'))
    expect(docs).toHaveLength(1)
    expect(docs[0]).not.toHaveProperty('sender')
    await expect(
      payload.create({ collection: 'form-submissions', data: {}, ...as('admin') }),
    ).rejects.toThrow()
    await expect(
      payload.update({ collection: 'form-submissions', id, data: { from: 'x' }, ...as('admin') }),
    ).rejects.toThrow()
  })
})
