# Branches

A tree-shaped thinking partner. Ask a hard question, get five distinct framings (skeptic, builder, historian, contrarian, first-principles), drill into any of them.

## Run locally

1. Drop your Anthropic API key into `.env.local`:

   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```

2. Install and run:

   ```bash
   npm install
   npm run dev
   ```

3. Open http://localhost:3000

## What's here

- `app/page.tsx` — main UI, owns tree state
- `app/api/expand/route.ts` — Claude calls (root expansion + deepen)
- `components/TreeView.tsx` — React Flow + dagre auto-layout
- `components/LensNode.tsx`, `RootNode.tsx` — custom nodes
- `lib/lenses.ts` — the five lens definitions + prompts
- `lib/tree.ts` — tree data model
- `lib/markdown.ts` — export as nested markdown bullets
- `lib/store.ts` — localStorage persistence

Single tree at a time. No auth, no DB, no sharing — by design, for the MVP.
