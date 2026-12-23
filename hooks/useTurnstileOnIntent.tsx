'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile'
import { TurnstileGate } from '@/lib/turnstileGate'

/**
 * Cloudflare Turnstile run only when a visitor shows intent to use the form:
 * nothing loads with the page; the first focus or input in a field mounts the
 * widget and runs the challenge (lib/turnstileGate.ts decides when). As on
 * n8builds.dev, whose widget this is.
 */
export function useTurnstileOnIntent(siteKey: string) {
  const [armed, setArmed] = useState(false)
  const [gate] = useState(() => new TurnstileGate({ mount: () => setArmed(true) }))
  const instance = useRef<TurnstileInstance | null>(null)
  const id = `turnstile-${useId().replace(/[^\w-]/g, '')}`

  const widget = armed ? (
    <WidgetLifetime onUnmount={gate.unloaded}>
      <Turnstile
        ref={instance}
        id={id}
        siteKey={siteKey}
        onWidgetLoad={() =>
          gate.loaded({ execute: () => instance.current?.execute(), reset: () => instance.current?.reset() })
        }
        onSuccess={gate.succeeded}
        onExpire={gate.expired}
        onError={gate.failed}
        // Invisible (the widget's mode in the Cloudflare dashboard), shown only if
        // Cloudflare ever needs the visitor to interact. 'never': an expired token is
        // replaced on the next intent, not in the background.
        options={{ execution: 'execute', appearance: 'interaction-only', refreshExpired: 'never' }}
        className="absolute"
      />
    </WidgetLifetime>
  ) : null

  return {
    /** Spread on the <form>: the first focus or input in any field asks for a token. */
    intentProps: { onFocus: gate.request, onInput: gate.request },
    /** Ask for a token now, if none is ready or on its way. */
    prepare: gate.request,
    /** A token, waiting for one if needed; null when none comes in time. */
    getToken: gate.getToken,
    /** The token was sent: tokens are single-use. */
    spend: gate.spend,
    /** The invisible widget, to render inside the form. */
    widget,
  }
}

/** Tells the gate when the widget leaves the page (the form re-renders as its sent screen). */
function WidgetLifetime({ onUnmount, children }: { onUnmount: () => void; children: React.ReactNode }) {
  useEffect(() => onUnmount, [onUnmount])
  return children
}
