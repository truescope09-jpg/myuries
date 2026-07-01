# Agent Instructions

- Use functional React components with hooks only.
- Use the `@/` path alias for imports from `src/`.
- Data fetching goes through React Query (`src/lib/query-client.js`) and
  the Base44 client (`src/api/base44Client.js`) — never fetch entities directly.
- UI primitives live in `src/components/ui`; prefer composing these over
  writing raw HTML/Tailwind for buttons, inputs, dialogs, etc.
- Keep entity shape in sync with `base44/entities/*.jsonc`.
- Run `npm run lint` before committing.
