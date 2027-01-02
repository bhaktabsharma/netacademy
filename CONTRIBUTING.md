# Contributing

1. Open an issue first for large changes.
2. Branch from `main`, then run `npm ci`, `npm run lint`, `npm test`, `npm run check:visuals` and `npm run build`.
3. Keep routes and `netacademy:*` storage keys backward compatible.

## Content rules
- Lessons and questions live in `src/content/`; extra depth is in `deeper.ts` and `expand.ts`.
- Cite a standard or vendor document for technical corrections.
- Do not copy text, questions or captures you have no right to share.
- Never describe a lab or command as tested on equipment unless it was.

## Visuals, images and labs
- Add diagrams in `src/content/visuals.ts`. Each needs alt text and a caption; run `npm run check:visuals`.
- Images need a licence that allows redistribution, and a credit in `src/content/photos.json`.
- Never present a drawn or generated image as a real screenshot or capture.
- A new lab also needs a diagram in `src/data/labDiagrams.ts`.

## Captures and browser tests
- `sudo python3 scripts/capture_lab.py` retakes the lab screenshots. Run it only on a disposable Linux VM, and check every image before committing.
- Regenerate README screenshots with `python scripts/screenshots.py` while the preview server runs.
- Regenerate captures with `python scripts/make_captures.py` (needs scapy).
- After `npm run build`, run `npx vite preview --port 4173`, then `python scripts/smoke.py` (needs Playwright with Chromium).
