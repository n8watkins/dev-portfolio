'use client'

import React, { useEffect, useRef, useState } from 'react'
import { LuCircleCheck, LuSend } from 'react-icons/lu'
import { ContactInput } from '@/components/ui/ContactInput'
import { ContactTextarea } from '@/components/ui/ContactTextarea'
import { useTurnstileOnIntent } from '@/hooks/useTurnstileOnIntent'
import { trackEvent } from '@/lib/analytics'
import {
  CONTACT_EMAIL,
  EMPTY,
  FIELDS,
  LIMITS,
  NOT_VERIFIED,
  TURNSTILE_SITE_KEY,
  fieldError,
  sendMessage,
  validate,
  type ContactErrors,
  type Field,
} from '@/lib/contactForm'

const EMAIL_LINK =
  'text-sky-300 underline decoration-sky-300/40 underline-offset-4 transition-colors hover:text-sky-200 max-sm:inline-flex max-sm:min-h-11 max-sm:items-center'
const WHITE_BUTTON =
  'inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-5 font-semibold text-slate-900 shadow-lg shadow-black/25 transition-colors hover:bg-sky-100 aria-disabled:cursor-wait aria-disabled:opacity-70'

type Status = 'idle' | 'sending' | 'sent' | 'failed'

/**
 * The contact form (components/contact/ContactPanel.tsx). What was typed stays
 * through a failed send; a sent message is cleared. Checks and the send itself
 * are in lib/contactForm.ts.
 */
export default function ContactForm() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState<ContactErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [failure, setFailure] = useState('')
  const honeypot = useRef<HTMLInputElement>(null)
  const busy = useRef(false)
  const again = useRef<HTMLButtonElement>(null)
  const toName = useRef(false)
  const turnstile = useTurnstileOnIntent(TURNSTILE_SITE_KEY)

  // The fields go once a message is sent, and come back for another: focus follows.
  useEffect(() => {
    if (status === 'sent') again.current?.focus({ preventScroll: true })
    if (status === 'idle' && toName.current) {
      toName.current = false
      document.getElementById('name')?.focus({ preventScroll: true })
    }
  }, [status])

  const change = (field: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...values, [field]: e.target.value }
    setValues(next)
    // A field showing an error checks itself again, so the error goes once fixed.
    if (errors[field]) setErrors({ ...errors, [field]: fieldError(field, next) })
  }

  // A mistyped address says so on leaving the field, not first after Send. Not on the
  // way to a button: a message appearing then would move it from under the click.
  const checkEmail = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.relatedTarget instanceof HTMLButtonElement || !values.email.trim()) return
    setErrors((now) => ({ ...now, email: fieldError('email', values) }))
  }

  const fail = (why: string) => {
    setFailure(why)
    setStatus('failed')
    trackEvent('contact_submit_error', { event_category: 'Contact' })
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy.current) return
    const found = validate(values)
    setErrors(found)
    const first = FIELDS.find((field) => found[field])
    if (first) {
      document.getElementById(first)?.focus()
      return
    }
    busy.current = true
    setStatus('sending')
    const token = await turnstile.getToken()
    if (!token) {
      busy.current = false
      return fail(NOT_VERIFIED)
    }
    // A token is good for one send; a retry gets a new one.
    turnstile.spend()
    const why = await sendMessage(values, token, honeypot.current?.value ?? '')
    busy.current = false
    if (why) {
      turnstile.prepare()
      return fail(why)
    }
    setValues(EMPTY)
    setStatus('sent')
    trackEvent('contact_submit_success', { event_category: 'Contact' })
  }

  const sending = status === 'sending'
  const field = (name: Field) => ({
    id: name,
    name,
    value: values[name],
    onChange: change(name),
    error: errors[name],
    readOnly: sending,
    'aria-required': true,
  })

  return (
    <form id="contact-form" noValidate onSubmit={submit} {...turnstile.intentProps}>
      {/* Read out when the words arrive in it, so it is there from the start. */}
      <p role="status" className="sr-only">
        {sending ? 'Sending your message' : status === 'sent' ? 'Sent. I will reply by email.' : ''}
      </p>

      {status === 'sent' ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center sm:py-16">
          <LuCircleCheck aria-hidden="true" className="h-12 w-12 text-emerald-400" />
          <p aria-hidden="true" className="text-lg font-semibold text-slate-50">
            Sent. I will reply by email.
          </p>
          <p className="text-sm text-slate-400">Thanks for reaching out.</p>
          <button
            ref={again}
            type="button"
            onClick={() => {
              toName.current = true
              setStatus('idle')
            }}
            className="mt-3 inline-flex h-11 cursor-pointer items-center rounded-full border border-slate-600 px-5 text-sm font-semibold text-slate-200 transition-colors hover:border-sky-400/60 hover:text-sky-300"
          >
            Send another message
          </button>
        </div>
      ) : (
        <>
          {/* Honeypot: hidden from people, filled by bots. */}
          <div className="hidden">
            <input ref={honeypot} type="text" name="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          </div>
          <div className="space-y-2 roomy:space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <ContactInput {...field('name')} label="Name" placeholder="Jane Smith" autoComplete="name" maxLength={LIMITS.name} />
              <ContactInput
                {...field('email')}
                type="email"
                label="Email"
                placeholder="jane@acme.com"
                autoComplete="email"
                maxLength={LIMITS.email}
                onBlur={checkEmail}
              />
            </div>
            <ContactInput {...field('topic')} label="Topic" placeholder="A role, a project ..." autoComplete="off" maxLength={LIMITS.topic} />
            <ContactTextarea
              {...field('message')}
              label="Message"
              placeholder="What are you building, and where can I help?"
              rows={4}
              // Shorter on a phone and in a short window, so the panel fits without scrolling.
              className="h-24 min-h-0 roomy:h-auto roomy:min-h-28"
              maxChars={LIMITS.message}
              charCount={values.message.length}
            />
          </div>

          <div role="alert">
            {status === 'failed' && (
              <div className="mt-3 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-slate-200">
                <p className="text-pretty">{failure}</p>
                {!failure.includes(CONTACT_EMAIL) && (
                  <p className="mt-1">
                    Or email me at{' '}
                    <a href={`mailto:${CONTACT_EMAIL}`} className="text-sky-300 underline underline-offset-4">
                      {CONTACT_EMAIL}
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-col items-center gap-2 roomy:mt-5 roomy:gap-3">
            {/* Invisible Turnstile: mounted and run on the first focus or input. */}
            {turnstile.widget}
            {/* aria-disabled, not disabled, so the keyboard is never dropped. */}
            <button type="submit" aria-disabled={sending} className={WHITE_BUTTON}>
              <LuSend aria-hidden="true" className="h-4 w-4" />
              {sending ? 'Sending' : status === 'failed' ? 'Try again' : 'Send message'}
            </button>
            {/* The failure above carries the address itself. */}
            {status !== 'failed' && (
              <p className="text-center text-sm text-balance text-slate-400">
                Or email me at{' '}
                <a href={`mailto:${CONTACT_EMAIL}`} className={EMAIL_LINK}>
                  {CONTACT_EMAIL}
                </a>
              </p>
            )}
          </div>
        </>
      )}
      <p className="mt-2 text-center text-xs text-slate-400 select-none roomy:mt-4">Protected by Cloudflare Turnstile</p>
    </form>
  )
}
