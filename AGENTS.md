# Agent instructions

<!-- release-kit -->
## Commits

- Write every commit message, and every pull request title, as a Conventional Commit: `type(scope): subject`, with type one of feat, fix, perf, security, refactor, docs, test, build, ci, chore, style, revert. A hook and a CI check reject anything else. Keep it to 100 characters or fewer; longer only warns.
- Use `feat` and `fix` only for changes a user would notice, and write those subjects for users: what they can now do or what works better, not the file, library or test you touched.
- This repo cuts no versioned releases, so don't bump versions, write a changelog or create `v*` tags.
- Land changes through pull requests: a pre-push hook blocks pushing straight to main and force pushes. Don't get around it with `--no-verify` or `RELEASE_KIT_ALLOW_DIRECT_PUSH=1` (that is for emergencies the owner asks for).
<!-- /release-kit -->

## Bundler: Turbopack everywhere

- Dev servers and tests run on Turbopack; never add `--webpack` to `next dev`, and never cap the heap (`NODE_OPTIONS=--max-old-space-size`): a capped heap makes Next restart and fail requests instead of saving memory.
- The production build (`npm run build`, Playwright's test build, the OpenNext build for Cloudflare) runs on Turbopack too (owner decision, 2026-11-01).
  Add `--webpack` back only for something that genuinely needs it, and write the reason here.
- Sentry (`@sentry/nextjs` 10) supports Turbopack builds on Next 15.4.1 and later: source maps upload after the compile (`runAfterProductionCompile`), matched by Turbopack's native debug IDs, and are deleted after upload; the instrumentation files work the same. Browser reports go through our own tunnel (`lib/sentry/tunnel.ts`), not `tunnelRoute`.
  Its webpack-only options do nothing under Turbopack, so the debug-logging tree-shake is `compiler.define` in `next.config.mjs`, not `webpack.treeshake`.
- The bundle analyzer is `npm run analyze` (`next analyze`), not `@next/bundle-analyzer` (webpack only).
- A worktree needs its own `npm ci`: Turbopack refuses a `node_modules` symlinked from outside the project.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
