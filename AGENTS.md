# Repository Guidelines

This document guides contributors working in this repository.

## Project Structure & Module Organization

- Application routes and UI live in `app/` (Next.js App Router).
- Shared utilities, hooks, and domain logic live in `lib/`.
- Static data (e.g., alloy/herb config) is in `data/`.
- Public assets (icons, images, fonts) are in `public/`.
- Build artifacts (`.next/`) and `node_modules/` are generated and should not be edited directly.

## Build, Test, and Development Commands

- `npm install` – install all dependencies.
- `npm run dev` – start the local Next.js dev server.
- `npm run build` – create a production build.
- `npm start` or `npm run start` – run the production build locally (if configured).
- `npm test` – run tests (if present); prefer targeted test runs while iterating.

## Coding Style & Naming Conventions

- Use TypeScript with strict typing where practical (`.ts`/`.tsx` in `app/` and `lib/`).
- Follow the configured ESLint setup in `eslint.config.mjs`; run `npx eslint .` before large changes.
- Prefer functional React components and hooks; keep components small and focused.
- Name files and folders using `kebab-case` for routes in `app/` and `camelCase` or `PascalCase` for utilities/components in `lib/`.
- Keep styling consistent with existing patterns (e.g., Tailwind or CSS Modules, as used).

## Testing Guidelines

- Keep tests near the code they cover (e.g., `*.test.ts`/`*.test.tsx`) or in a `__tests__/` folder, following existing patterns.
- Aim to cover core calculation logic in `lib/` with unit tests.
- Use descriptive test names that state behavior, not implementation.
- Run the relevant test command before pushing (`npm test` or framework-specific script).

## Commit & Pull Request Guidelines

- Write concise commit messages in the imperative mood (e.g., `Add herb ratio calculator`, `Fix alloy rounding logic`).
- Group related changes into a single commit; avoid bundling refactors with feature changes.
- For pull requests, include:
  - A short summary of the change and motivation.
  - References to related issues or tickets.
  - Screenshots or GIFs for UI changes (before/after where helpful).
  - Notes on testing performed and any known limitations.

