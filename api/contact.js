import { email } from '../src/content.js'
import { formatLetter, normalizeLetter, validateLetter } from '../src/contact-letter.js'

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store')
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ error: 'Use POST to send a letter.' })
  }
  if (!process.env.RESEND_API_KEY) {
    return response.status(503).json({ code: 'mail_unconfigured' })
  }

  let input
  try {
    input = typeof request.body === 'string' ? JSON.parse(request.body) : request.body
  } catch {
    return response.status(400).json({ error: 'Invalid letter.' })
  }

  const letter = normalizeLetter(input)
  const error = validateLetter(letter)
  if (error) return response.status(400).json({ error })
  if (typeof input?.id !== 'string' || !/^[a-z0-9-]{16,70}$/i.test(input.id)) {
    return response.status(400).json({ error: 'Invalid letter reference.' })
  }

  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + process.env.RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'portfolio-letter/' + input.id,
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev',
        to: [email],
        reply_to: letter.email,
        subject: 'A portfolio letter from ' + letter.name,
        text: formatLetter(letter),
      }),
      signal: AbortSignal.timeout(12000),
    })
    if (!sent.ok) return response.status(502).json({ error: 'The letter could not be sent. Please try again.' })
    const result = await sent.json()
    if (!result.id) return response.status(502).json({ error: 'The letter could not be sent. Please try again.' })
    return response.status(201).json({ sent: true })
  } catch {
    return response.status(502).json({ error: 'The letter could not be sent. Please try again.' })
  }
}
