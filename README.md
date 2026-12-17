# StudioKit Builder (FormForge Studio)

Build branded, print-ready operational forms (intake forms, consent waivers, quotes, invoices, inspection checklists) and export them as fillable PDFs or print-ready HTML. Includes an instant offline local generator with 14 industry blueprints and a custom niche synthesizer — no API key required.

## Requirements

- Node.js 20.11+ (uses `import.meta.dirname`)

## Setup

```bash
npm install
npm run dev                  # http://127.0.0.1:3000
```

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Express + Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm start` | Serve the production build (`NODE_ENV=production`) |
| `npm run lint` | Type check (`tsc --noEmit`, strict) |
| `npm test` | Run Vitest unit & exporter tests |
| `npm run clean` | Remove build output |

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Server port |
| `HOST` | `127.0.0.1` | Bind address (use `0.0.0.0` to expose, e.g. in a container) |

## Editor shortcuts

| Shortcut | Action |
|---|---|
| Ctrl/Cmd+Z | Undo |
| Ctrl/Cmd+Y or Ctrl/Cmd+Shift+Z | Redo |
| Tab, then Enter/Space | Focus and select a card |
| Delete / Backspace | Delete selected card |
| Alt+↑ / Alt+↓ | Move selected card up / down |
| Ctrl/Cmd+D | Duplicate selected card |
| ? | Open / close keyboard shortcuts guide |
| Esc | Close modal/drawer, or deselect |

## Data storage

Work is autosaved to IndexedDB (falling back to `localStorage`). Saved data is versioned (`schemaVersion`) and validated on load. Items that fail validation are never deleted: a copy is kept in a `recovery-*` record. Use **Export Backup** / **Import Backup** in the left sidebar to move work between browsers.
