# StudioKit Builder (FormForge Studio)

Build branded, print-ready operational form packs (intake forms, consent waivers, care cards, menus, delivery sheets) and export them as fillable PDFs or print-ready HTML. Optional Gemini integration generates form packs and marketplace listing kits.

## Requirements

- Node.js 20.11+ (uses `import.meta.dirname`)
- A Gemini API key (optional; only needed for AI generation)

## Setup

```bash
npm install
cp .env.example .env.local   # then set GEMINI_API_KEY
npm run dev                  # http://127.0.0.1:3000
```

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Express + Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm start` | Serve the production build (`NODE_ENV=production`) |
| `npm run lint` | Type check (`tsc --noEmit`, strict) |
| `npm test` | Run Vitest unit tests |
| `npm run clean` | Remove build output |

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | – | Enables AI generation endpoints |
| `PORT` | `3000` | Server port |
| `HOST` | `127.0.0.1` | Bind address (use `0.0.0.0` to expose, e.g. in a container) |
| `AI_RATE_LIMIT_PER_MIN` | `10` | Per-client limit on AI endpoints |

## Editor shortcuts

| Shortcut | Action |
|---|---|
| Ctrl/Cmd+Z | Undo |
| Ctrl/Cmd+Y or Ctrl/Cmd+Shift+Z | Redo |
| Tab, then Enter/Space | Focus and select a card |
| Delete / Backspace | Delete selected card |
| Alt+↑ / Alt+↓ | Move selected card up / down |
| Ctrl/Cmd+D | Duplicate selected card |
| Esc | Close modal/drawer, or deselect |

## Project layout

- `server.ts` – Express server, AI endpoints, Vite middleware
- `src/App.tsx` – app state, toolbar, shortcuts
- `src/components/` – canvas, sidebar, inspector, modals
- `src/lib/exporters/` – PDF and HTML exporters (lazy-loaded)
- `src/data/` – seed packs, presets, local generators
- `src/server/` – Gemini request handling

## Data storage

Work is autosaved to IndexedDB (falling back to localStorage). Saved data is versioned (`schemaVersion`) and validated on load. Items that fail validation are never deleted: a copy is kept in a `recovery-*` record. Use **Export Backup** / **Import Backup** in the left sidebar to move work between browsers.
