# Contributing

1. Open an issue first for large changes.
2. Branch from `main`, then run `npm ci`, `npm test` and `npm run build`.
3. Keep routes and `netacademy:*` storage keys backward compatible.

## Content rules
- Lessons and questions live in `src/content/`; extra depth is in `deeper.ts`.
- Cite a standard or vendor document for technical corrections.
- Do not copy text, questions or captures you have no right to share.
- Never describe a lab or command as tested on equipment unless it was.

## Captures and browser tests
- Regenerate captures with `python scripts/make_captures.py` (needs scapy).
- After `npm run build`, run `npx vite preview --port 4173`, then `python scripts/smoke.py` (needs Playwright with Chromium).
