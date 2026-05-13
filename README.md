# Branches

A tree-shaped thinking partner. Ask a hard question, get five distinct framings instead of one answer, and drill into any of them.

Most LLM tools are chat. Chat is linear, but thinking isn't — when you bring a real question to a smart friend, you don't want one confident reply, you want parallel angles you can compare. Branches gives you that: every question expands into five lenses (skeptic, builder, historian, contrarian, first-principles), and any node can be expanded again into three sub-takes within that same lens. The tree itself is the artifact.

## Quick start

```bash
cd /Users/tushar_nandy/Projects/anything
npm install         # first time only
npm run dev         # starts dev server on :3000
```

Then open http://localhost:3000.

Stop the server with `Ctrl+C` in its terminal.

## API key

Branches calls Anthropic's API directly from a Next.js route. The key lives in `.env.local` (gitignored):

```
ANTHROPIC_API_KEY=sk-ant-...
```

Get one from [console.anthropic.com](https://console.anthropic.com/) → Settings → API Keys. Restart `npm run dev` after editing `.env.local` — Next.js only reads it at process start.

## Common commands

**Check the server is up:**
```bash
curl -s -o /dev/null -w "HTTP %{http_code}\n" http://localhost:3000/
```

**Run with shell env stripped** (use if you suspect a stale shell-exported key is overriding `.env.local`):
```bash
cd /Users/tushar_nandy/Projects/anything
env -u ANTHROPIC_API_KEY npm run dev
```

**See what's holding port 3000:**
```bash
lsof -i :3000
```

**Kill a stuck server by PID, then restart** (replace `12345` with the actual PID):
```bash
kill -9 12345 && cd /Users/tushar_nandy/Projects/anything && npm run dev
```

**Kill whatever's on port 3000 and restart in one shot** (no PID lookup needed):
```bash
lsof -ti :3000 | xargs kill -9 2>/dev/null; cd /Users/tushar_nandy/Projects/anything && npm run dev
```

**Type-check without running:**
```bash
npx tsc --noEmit
```

## How it works

```
┌────────────────────┐
│  app/page.tsx      │  React client. Owns the tree state.
│                    │  Calls /api/expand for root + deepen.
│                    │  Persists current tree to localStorage.
└─────────┬──────────┘
          │ fetch
          ▼
┌────────────────────┐
│ app/api/expand     │  Server route. Two modes:
│   /route.ts        │   - mode:"root"   → 5 lenses for a question
│                    │   - mode:"deepen" → 3 sub-takes within a lens
│                    │  Returns structured JSON.
└─────────┬──────────┘
          │ Anthropic SDK
          ▼
       Claude API (claude-opus-4-7)
```

The tree renders via [React Flow](https://reactflow.dev/) with [dagre](https://github.com/dagrejs/dagre) for top-down auto-layout. The whole tree is in client state — there's no DB.

### The five lenses

Defined in `lib/lenses.ts`. Each has a prompt that's injected into the Claude system message:

| Lens | What it does |
|------|--------------|
| **Skeptic** | Challenges how the question is framed and the assumptions it smuggles in. |
| **Builder** | Names a concrete first action — something to test, not theorize about. |
| **Historian** | Cites specific precedents and analogs where similar dynamics played out. |
| **Contrarian** | Argues the unpopular position thoughtful people would dismiss. |
| **First-principles** | Strips the question to fundamentals — what's actually being asked. |

Edit `lib/lenses.ts` to change the names, colors, or prompts. The order in that array determines display order.

## File layout

```
app/
  layout.tsx              site metadata, fonts, body shell
  page.tsx                main UI — state, expand/deepen, export
  globals.css             Tailwind + a few CSS resets
  api/expand/route.ts     POST handler for both expand modes

components/
  TopBar.tsx              header with New tree / Export buttons
  QuestionBar.tsx         input for the root question
  TreeView.tsx            React Flow canvas + dagre layout glue
  RootNode.tsx            the dark "question" card at the top
  LensNode.tsx            individual lens/sub-take card

lib/
  lenses.ts               five lens definitions + prompts + accent colors
  tree.ts                 Tree/BranchNode types + helpers
  layout.ts               dagre layout helper
  store.ts                localStorage persistence
  markdown.ts             tree → nested markdown export
```

## Features in the MVP

- Ask a question → five lens cards, dagre-laid-out
- Click "Go deeper" on any card → three sub-takes within that lens, attached as children
- Single tree persists across reloads (localStorage)
- "Export markdown" downloads the whole tree as nested bullets
- "New tree" clears state (with a confirm)
- React Flow zoom/pan/minimap controls

## Intentionally not in the MVP

- No auth, no DB, no accounts
- No tree library / history — one tree at a time
- No sharing links
- No streaming (each expansion is one round-trip, ~5–10s)
- No edit/delete on individual nodes

These are the obvious next things to add once the core loop earns them.

## Troubleshooting

**`401 invalid x-api-key`** — Anthropic is rejecting the key. Most common cause: a stale `ANTHROPIC_API_KEY` exported in your shell rc (`~/.zshrc`) is overriding `.env.local`, because Next.js gives precedence to existing process env. Two fixes:
- Remove the `export ANTHROPIC_API_KEY=...` line from `~/.zshrc` (cleanest).
- Or run with the var stripped: `env -u ANTHROPIC_API_KEY npm run dev`.

To test the key directly against Anthropic (bypasses the app entirely):
```bash
KEY=$(grep '^ANTHROPIC_API_KEY=' .env.local | cut -d= -f2-)
curl -s -w "\nHTTP %{http_code}\n" https://api.anthropic.com/v1/messages \
  -H "x-api-key: $KEY" -H "anthropic-version: 2023-06-01" -H "content-type: application/json" \
  -d '{"model":"claude-opus-4-7","max_tokens":10,"messages":[{"role":"user","content":"hi"}]}'
```

**Port 3000 already in use** — see the kill commands above.

**Empty / broken tree after upgrade** — clear localStorage:
```js
localStorage.removeItem("branches:current-tree")
```
(Run that in the browser devtools console, then reload.)

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript
- Tailwind CSS v4
- React Flow + dagre for the tree canvas
- `@anthropic-ai/sdk` for Claude calls
- Model: `claude-opus-4-7`
