# Herboloy Calculator

Herboloy Calculator is a **Next.js + TypeScript + Tailwind** web tool for players of **Bloobs Adventure Idle** to plan and optimize **potion crafting** in the Herbology skill, with a visual crafting graph and shareable plans.

Players select a potion and quantity and see:

- All required ingredients (including intermediate items)
- XP per crafting step and total XP
- A visual crafting graph (React Flow)
- A shareable short URL for the current plan
- A mobile-friendly layout with sticky controls
- Optional light/dark themes via a theme toggle

> Game data and behavior are kept in sync with Bloobs Adventure Idle via static JSON files in `data/`.

## Tech Stack

- [Next.js](https://nextjs.org) (App Router) with TypeScript
- [Tailwind CSS](https://tailwindcss.com) for styling
- [React Flow](https://reactflow.dev) for the crafting graph
- [React Icons](https://react-icons.github.io/react-icons/) for contextual icons

## Getting Started

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Then open `http://localhost:3000` in your browser.

Key scripts:

- `npm run dev` – start the development server
- `npm run build` – build the production bundle
- `npm start` – run the production build
- `npm run lint` – run ESLint

## How to Use

1. **Select a potion** on the potion selection page (search by typing, click a tile).
2. **Enter the quantity** you want to craft (no default quantity is filled; the button stays disabled until a valid positive number is entered).
3. Click **Plan crafting** to generate the plan for that potion and quantity.
4. On the plan page, view the **results summary** (total XP, base ingredients, steps) in the floating sidebar and the **crafting graph** in the background.
5. Adjust the **quantity** directly on the plan page; the plan and URL are kept in sync.
6. Use the **Share plan** button to copy a short URL like `/plan/<encoded>` to your clipboard; a small toast confirms that the link was copied.
7. Use the **Change potion** control to go back to the potion selection screen and pick something else.
8. Use the **footer toggle** (bottom of the screen) to reveal or hide extra info and settings like game version, links, and the light/dark theme toggle.

## Data & Game Version

- Game data lives in:
  - `data/items.json`
  - `data/recipes.json`
- Game version metadata lives in `lib/gameVersion.ts` and is shown in the UI (e.g., `0.2.6.4 "Mouse Bloobimization"`).
- These files are updated manually when the game changes.

## Project Structure (High Level)

- `app/` – Next.js pages and UI (potion selection, plan routes, layout)
- `components/` – shared UI components (header, footer, potion selection, plan client, theme toggle)
- `lib/gameData.ts` – item/recipe types and lookup helpers
- `lib/gameVersion.ts` – game version information
- `lib/planEncoding.ts` – encode/decode logic for shareable plan URLs
- `lib/planner.ts` – core planning logic (ingredients, XP, steps, graph)
- `data/` – static game data JSON
- `public/` – static assets, including the potion-flask favicon (`favicon.svg`)

