/**
 * The contact form's fields, checks and send. The message goes to
 * n8builds.dev's /api/contact, the one backend for both sites (bot check,
 * limits, emails): that Worker answers this origin only, and marks the topic
 * "[Portfolio]". The checks here mirror its schema (lib/validations/contact.ts
 * there), so a visitor is told what to fix before anything is sent.
 */

export const CONTACT_EMAIL = 'contact@n8builds.dev'
export const CONTACT_API = 'https://n8builds.dev/api/contact'
/** n8builds.dev's Turnstile site key (public): its widget covers subdomains of n8builds.dev. Tests set Cloudflare's test key. */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '0x4AAAAAADog7ERSblVox21J'

export const FIELDS = ['name', 'email', 'topic', 'message'] as const
export type Field = (typeof FIELDS)[number]
export type ContactValues = Record<Field, string>
export type ContactErrors = Partial<Record<Field, string>>

export const EMPTY: ContactValues = { name: '', email: '', topic: '', message: '' }
export const LIMITS = { name: 50, email: 100, topic: 120, message: 1000 } as const

const NAME = /^[a-zA-ZÀ-ÿ\u0100-\u017F\u0180-\u024F\u1E00-\u1EFF '.-]+$/
// Zod's default email pattern, which the server applies.
const EMAIL = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/

const check: Record<Field, (value: string) => string | undefined> = {
  name: (v) => {
    if (v.length < 2) return 'Name must be at least 2 characters'
    if (v.length > LIMITS.name) return 'Name must be less than 50 characters'
    if (!NAME.test(v)) return 'Name contains invalid characters'
  },
  email: (v) => {
    if (v.length > LIMITS.email) return 'Email must be less than 100 characters'
    if (!EMAIL.test(v)) return 'Please enter a valid email address'
  },
  topic: (v) => {
    if (!v.trim()) return 'Please add a topic, a few words on what your message is about'
    if (v.trim().length > LIMITS.topic) return 'Topic must be less than 120 characters'
  },
  message: (v) => {
    if (v.length < 10) return 'Message must be at least 10 characters'
    if (v.length > LIMITS.message) return 'Message must be less than 1000 characters'
  },
}

export const fieldError = (field: Field, values: ContactValues) => check[field](values[field])

export function validate(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {}
  for (const field of FIELDS) {
    const error = fieldError(field, values)
    if (error) errors[field] = error
  }
  return errors
}

export const NOT_SENT = 'Your message was not sent. Please try again in a minute.'
export const NOT_CONFIRMED = 'No answer came back, so I cannot tell whether your message was sent.'
export const NOT_VERIFIED =
  'Your message was not sent: your browser could not be verified (an ad or privacy blocker can cause this). Please reload and try again.'

const SEND_TIMEOUT_MS = 20_000

/** Sends the message. Null when it went out, else what to tell the visitor. */
export async function sendMessage(values: ContactValues, turnstile: string, honeypot: string): Promise<string | null> {
  try {
    const response = await fetch(CONTACT_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, turnstile, honeypot }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    })
    if (response.ok) return null
    // Only the API's own messages are text; an edge answer gets the fixed one.
    const body: unknown = await response.json().catch(() => null)
    const error = (body as { error?: unknown } | null)?.error
    return typeof error === 'string' && error ? error : NOT_SENT
  } catch (error) {
    return error instanceof DOMException && error.name === 'TimeoutError' ? NOT_CONFIRMED : NOT_SENT
  }
}
