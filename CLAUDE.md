# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (Vite)
npm run build    # Production build → dist/
npm run preview  # Preview production build locally
```

No test framework is configured.

## What This App Is

**Jama** is a Spanish-language restaurant bill splitter (React 19 + Vite, deployed on Vercel). Users add shared dishes, add people, track individual orders, optionally honor one guest (they don't pay), and get a breakdown of what each person owes with configurable tip.

## Architecture

All state lives in `src/state/useJama.js` — a single custom hook. The UI is four components that consume it:

- **`App.jsx`** — orchestrator; owns the FAB, triggers `calculate()`, manages result visibility
- **`SharedItems.jsx`** — add/remove dishes split among everyone
- **`PeopleList.jsx`** + **`PersonCard.jsx`** — per-person item tracking and honored-guest toggle
- **`Summary.jsx`** — results: tip selector (chips or fixed amount), per-person breakdown, share button

### State hook (`useJama.js`)

Key concepts:
- `sharedItems[]` — dishes split equally among all payers
- `people[]` — each has `id`, `name`, `items[]`
- `honoredId` — one person whose share is redistributed to others
- `tipPct` / `tipFixed` — mutually exclusive tip modes
- `calculate()` — returns a breakdown array; honored person's share is redistributed proportionally

Helpers in the hook: `fmt()` (formats as `S/. X.XX` Peruvian soles), `esc()`, `initials()`, `personTotal()`.

### Styling

Plain CSS in `src/index.css`. Dark theme (`#0f0f0f` bg, `#f97316` orange accent, `#22c55e` green for honored). Mobile-first. No CSS framework or preprocessor.

## Key Behaviors to Preserve

- The honored guest's individual items are redistributed among other payers, not charged to them.
- Tip can be percentage (chips: 0/5/10/15/20%) or fixed amount — switching one clears the other.
- `buildShareText()` in `Summary.jsx` produces the clipboard/native-share output.
- Share uses the Web Share API with clipboard fallback (Safari-compatible pattern fixed in commit `3e6c66c`).

## Workflow de cambios

Antes de crear cualquier commit:
1. Avisar al usuario que los cambios están listos para probar.
2. Pedir que pruebe la funcionalidad afectada y confirme que funciona.
3. Solo después de recibir confirmación explícita del usuario, crear el commit.
4. Luego del commit, desplegar a Vercel con `vercel --prod` (o preview si corresponde).

No omitir este paso aunque los cambios parezcan triviales.
