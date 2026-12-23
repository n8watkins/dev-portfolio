// The browser Sentry SDK and its configuration, loaded lazily by
// lib/sentry/lazy.ts (never import this module statically from client code).
import * as Sentry from '@sentry/nextjs'
import { SENTRY_DSN } from '../sentryDsn.mjs'

Sentry.init({
  dsn: SENTRY_DSN,
  // Same-origin, so ad blockers and the CSP let reports through (lib/sentry/tunnel.ts).
  tunnel: '/monitoring',

  tracesSampleRate: 0.1,

  // Setting this option to true will print useful information to the console while you're setting up Sentry.
  debug: false,
  replaysOnErrorSampleRate: 1.0,

  // Ordinary visits are not recorded (owner, 2026-12-23), only ones that hit an
  // error. The privacy page on n8builds.dev says so: keep them in step.
  replaysSessionSampleRate: 0,

  // You can remove this option if you're not planning to use the Sentry Session Replay feature:
  integrations: [
    Sentry.replayIntegration({
      // Additional Replay configuration goes in here, for example:
      maskAllText: true,
      blockAllMedia: true,
    }),
    Sentry.feedbackIntegration({
      // Additional SDK configuration goes in here, for example:
      // The site is dark only, so the trigger and form use the dark theme below.
      colorScheme: 'dark',
      submitButtonLabel: 'Send Bug Report',
      formTitle: 'Bug Report',
      // Standard theming: light modal in light mode, dark modal in dark mode
      themeLight: {
        // Light modal for light mode
        background: '#ffffff',
        backgroundHover: '#f8fafc',
        foreground: '#1e293b',
        border: '#e2e8f0',
        submitButtonBackground: '#8b5cf6',
        submitButtonBackgroundHover: '#7c3aed',
        submitButtonForeground: '#ffffff',
        cancelButtonBackground: '#f1f5f9',
        cancelButtonBackgroundHover: '#e2e8f0',
        cancelButtonForeground: '#64748b',
      },
      themeDark: {
        // Dark modal for dark mode
        background: '#1e293b',
        backgroundHover: '#334155',
        foreground: '#f8fafc',
        border: '#475569',
        submitButtonBackground: '#8b5cf6',
        submitButtonBackgroundHover: '#7c3aed',
        submitButtonForeground: '#ffffff',
        cancelButtonBackground: '#475569',
        cancelButtonBackgroundHover: '#64748b',
        cancelButtonForeground: '#f8fafc',
      },
      // Always show widget (emoji at small screens, text at xl+)
      // Show only icon until 1030px, then show text
      buttonLabel: '',
      triggerLabel: '',
      triggerAriaLabel: 'Report a bug to our team',
    }),
  ],
})

export { Sentry }
