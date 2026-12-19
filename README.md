# FormForge Studio (StudioKit Builder)

A browser-based studio for designing branded, print-ready US Letter (`8.5" × 11"`) operational forms — client intake forms, quotes & invoices, consent waivers, and inspection checklists — and exporting them as **fillable AcroForm PDFs** or **print-ready HTML**.

Everything runs locally in your browser with automatic offline saving and zero API keys required.

---

## How to Use the App

### 1. Start a New Form

When you first open the app (or click **Browse** under **Starter Presets** in the left sidebar), choose one of two ways to start:

- **Starter Presets** (single-page, clean templates):
  - **Blank Form** — 1 section with basic contact fields to build from scratch
  - **Client Intake** — contact fields, service checkboxes, notes, and signature
  - **Quote & Invoice** — billing details, itemized line-items table, notes, totals, and approval
  - **Consent & Waiver** — participant info, numbered agreement clauses with checkboxes, and dual signatures
  - **Checklist & Inspection** — reference details, Pass/Fail/N/A matrix checklist, findings notes, and sign-off
- **Local Form Pack Generator** (click **AI Form Pack** in the top toolbar):
  - Choose from **14 curated industry blueprints** or type any custom niche, enter your company name, select a visual aesthetic and 1–8 page templates, and generate a complete multi-page pack plus an Etsy/Gumroad Marketplace Listing Kit instantly offline.

### 2. Customize Branding & Theme (Left Sidebar)

- **Pages (Drag or Click):** Click a page to edit it, drag pages to reorder them, or click **+ Blank Page** / **Duplicate Page** (top toolbar) to add more sheets.
- **Brand Identity:** Edit your **Company Name**, **Tagline**, and **Contact Line**, and upload a **Company Logo** (auto-scaled to 400×400 PNG; SVGs stay vector) or **Hero Banner** photo (auto-scaled to 1400×700 JPEG).
- **Theme Presets:** Pick from **12 built-in Light & Dark themes** (fonts, colors, input styles, and corner radii update in one click).
- **Page & Surface Controls:**
  - Switch **Page Mode** (Light / Dark) per page.
  - Pick an **Input Style** (`Underline`, `Shaded`, or `Bordered`).
  - Adjust **Block Corner Radius** and **Input Corner Radius** (`0–24px` slider or `None / 4 / 8 / 14` quick presets).
  - Change the **Header Style**, **Corner Accent**, **Fonts**, and individual **Palette Colors**.

### 3. Edit the Form Layout (Center Canvas + Right Inspector)

- **Inline Editing:** Click directly on the page title, subtitle, card titles, or field labels on the 8.5×11" canvas to rename them.
- **Rows & Columns:**
  - Click **+ Add Row** above the canvas to append a new row.
  - Hover over a row to switch its column split (`12`, `6+6`, `7+5`, `8+4`), move it up/down, or delete it.
- **Section Cards & Blocks:**
  - Click any card to select it and open its settings in the **Right Inspector** (change card variant, add/reorder/remove blocks, edit fields, checkbox options, matrix rows, table columns/widths, totals rows, numbered clauses, or signers).
  - Supported block types: **Field Grid**, **Checkbox Group**, **Matrix Checklist**, **Fillable Table**, **Totals Stack**, **Ruled Notes**, **Numbered Clauses**, and **Signature Row**.
- **Page-Height Guide:** A dashed horizontal line at `792pt` marks the bottom of one US Letter page; content below it will automatically compress in PDF export.
- **Canvas Controls:** Use the zoom buttons (`-`, `100%`, `+`), **Undo / Redo**, and the two panel toggle buttons in the toolbar to expand your workspace.

### 4. Preview, Preflight & Export

- **Preview PDF:** Opens a live preview of the real generated fillable PDF alongside **Preflight Checks** (flags missing titles, missing AcroForm field names, unbalanced table column widths, or dense pages — click **Jump to Page N** to fix any warning).
- **Export Fillable PDF:** Downloads a multi-page interactive PDF with clickable checkboxes and typable AcroForm text fields.
- **Export Print HTML:** Downloads a standalone print-ready HTML file with built-in print styling and a clear-form button.
- **Marketplace Kit:** Opens the Etsy/Gumroad SEO title, tags, listing description, and buyer delivery sheet for your pack.

### 5. Autosave & Backups

- Changes autosave automatically to your browser's **IndexedDB** (with a live **Saved / Saving…** indicator in the toolbar).
- Use **Export Backup** and **Import Backup** at the bottom of the left sidebar to save or move your work as a `.json` file.
- Click **Reset to Blank Form** to start fresh (reversible with **Undo**).

---

## Keyboard Shortcuts

Press `?` anytime in the app to open the shortcuts guide.

| Shortcut                                | Action                                     |
| --------------------------------------- | ------------------------------------------ |
| `Ctrl` / `Cmd` + `Z`                    | Undo                                       |
| `Ctrl` / `Cmd` + `Y` (or `Shift` + `Z`) | Redo                                       |
| `Tab`, then `Enter` / `Space`           | Focus and select a card on the canvas      |
| `Alt` + `↑` / `↓`                       | Move selected card up / down in its column |
| `Ctrl` / `Cmd` + `D`                    | Duplicate selected card                    |
| `Delete` / `Backspace`                  | Delete selected card                       |
| `?`                                     | Open / close keyboard shortcuts guide      |
| `Esc`                                   | Close open modal/drawer, or deselect card  |

---

## Local Development

**Requirements:** Node.js 20.11+

```bash
npm install
npm run dev       # http://127.0.0.1:3000
```

### Scripts

| Script          | Description                                        |
| --------------- | -------------------------------------------------- |
| `npm run dev`   | Express + Vite dev server with HMR                 |
| `npm run build` | Production build into `dist/`                      |
| `npm start`     | Serve the production build (`NODE_ENV=production`) |
| `npm run lint`  | Strict TypeScript type check (`tsc --noEmit`)      |
| `npm test`      | Run Vitest unit & exporter tests                   |
| `npm run clean` | Remove build output                                |

### Environment Variables

| Variable         | Default     | Purpose                                                             |
| ---------------- | ----------- | ------------------------------------------------------------------- |
| `PORT`           | `3000`      | Server port                                                         |
| `HOST`           | `127.0.0.1` | Bind address (set `0.0.0.0` in containers)                          |
| `VITE_BASE_PATH` | `/`         | Base URL path for subpath hosting (e.g., `/forms/` on GitHub Pages) |

---

## Deployment (GitHub Pages CI/CD)

Pushes to `main` automatically run `.github/workflows/ci.yml`:

1. Type check (`npm run lint`)
2. Unit & PDF/HTML export tests (`npm test`)
3. Production build (`npm run build` with `VITE_BASE_PATH=/<repo>/`)
4. Deploy `dist/` to **GitHub Pages**

To enable it once on GitHub: **Repository Settings → Pages → Build and deployment → Source → GitHub Actions**.
