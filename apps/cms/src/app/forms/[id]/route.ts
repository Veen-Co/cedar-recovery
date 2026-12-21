import config from '@payload-config'
import { after } from 'next/server'
import { getPayload } from 'payload'

import {
  hasSentTooMany,
  notify,
  passesTurnstile,
  readAnswers,
  senderId,
  TRAP_FIELD,
  TURNSTILE_FIELD,
} from '@/lib/forms'

// Where the site's forms send (apps/web/src/components/blocks/Form.astro). The
// only way to add a submission: the REST API refuses to create one.

export const dynamic = 'force-dynamic'

const MAX_BYTES = 200_000

interface Reply {
  message: string
  errors?: Record<string, string>
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  // The site's script asks for JSON. Without it, the browser shows the reply
  // as a page of its own, so send plain text a visitor can read.
  const wantsJson = request.headers.get('accept')?.includes('application/json')
  const reply = (status: number, body: Reply) => {
    const headers = {
      // Any site may read the reply. It holds nothing private, and cookies
      // aren't used, so this gives another site nothing.
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': 'no-store',
    }
    if (wantsJson) return Response.json(body, { status, headers })
    const lines = [body.message, ...Object.values(body.errors ?? {})]
    return new Response(lines.join('\n'), {
      status,
      headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' },
    })
  }

  const id = Number((await params).id)
  if (!Number.isSafeInteger(id) || id < 1) return reply(404, { message: 'Form not found.' })
  if (!request.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded')) {
    return reply(415, { message: 'Unsupported format.' })
  }
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES) {
    return reply(413, { message: 'That’s too long to send.' })
  }
  const body = await request.text()
  if (body.length > MAX_BYTES) return reply(413, { message: 'That’s too long to send.' })
  const sent = new URLSearchParams(body)

  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'forms',
    where: { id: { equals: id }, _status: { equals: 'published' } },
    depth: 0,
    limit: 1,
  })
  const form = docs[0]
  if (!form) return reply(404, { message: 'This form is no longer available.' })

  // Told it worked, a bot has no reason to try something else.
  if (sent.get(TRAP_FIELD)) return reply(200, { message: form.confirmation })

  const { answers, email, empty, errors } = readAnswers(form, sent)
  if (Object.keys(errors).length > 0) {
    return reply(400, { message: 'Please check the form and try again.', errors })
  }
  if (empty) return reply(400, { message: 'Please fill in the form first.' })

  const sender = senderId(request.headers)
  if (await hasSentTooMany(payload, sender)) {
    return reply(429, { message: 'You’ve sent several messages. Please try again in 10 minutes.' })
  }
  if (!(await passesTurnstile(payload, sent.get(TURNSTILE_FIELD)))) {
    return reply(400, { message: 'We couldn’t confirm you’re not a robot. Please try again.' })
  }

  const page = sent.get('page')
  const submission = await payload.create({
    collection: 'form-submissions',
    data: {
      form: form.id,
      formTitle: form.title,
      answers,
      from: email ?? answers[0].value.slice(0, 100),
      page: page?.startsWith('/') ? page.slice(0, 300) : undefined,
      emailStatus: 'pending',
      sender,
    },
    depth: 0,
  })

  const send = () => notify(payload, form, submission, email)
  try {
    // The visitor doesn't wait for the email.
    after(send)
  } catch {
    // Not inside a Next request, as in the tests.
    await send()
  }
  return reply(200, { message: form.confirmation })
}
