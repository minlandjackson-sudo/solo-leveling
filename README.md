<div align="center">

<img src="resources/logo.svg" width="96" height="96" alt="Ascendant logo" />

# Ascendant

**Level up your real life.**

A local-first desktop RPG where real, proven work earns XP, ranks and rewards.

[![CI](https://github.com/minlandjackson-sudo/solo-leveling/actions/workflows/ci.yml/badge.svg)](https://github.com/minlandjackson-sudo/solo-leveling/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Electron](https://img.shields.io/badge/Electron-31-47848F?logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Platform](https://img.shields.io/badge/platform-Windows-0078D6)

</div>

---

Most habit trackers trust a checkbox. Ascendant asks for proof: focus quests only pay XP from a finished focus-timer session, and other quests need a short note about what you did. Miss a daily and you get a penalty quest. Fail that, and your streaks reset.

Everything stays on your machine in a local SQLite database. There are no accounts and no cloud.

## Status

Ascendant is under active development. See the [roadmap](#roadmap).

| Area | State |
|---|---|
| Profile, levels, ranks (E → Ascendant), XP engine | ✅ Built |
| Achievements, collections, identity, timeline, campaigns | ✅ Built |
| Local SQLite database with versioned migrations | ✅ Built |
| 7 themes, 4 layouts, custom background, widget dashboard | ✅ Built |
| Quests, habits, focus timer, journal, penalty quests | 🚧 Next |
| Skill tree, data-driven challenges, party rewards | 🚧 Planned |
| Demo mode, Windows installer | 🚧 Planned |
| AI mentor (local, via Ollama) | 💤 Later |

## Tech stack

| Layer | Technology |
|---|---|
| Desktop runtime | Electron |
| UI | React 18, Tailwind CSS, Framer Motion |
| Language | TypeScript (strict) |
| Build | Vite + electron-vite |
| State | Zustand |
| Database | SQLite via better-sqlite3 (main process only) |
| Charts | Recharts |
| Packaging | electron-builder |

## Getting started

Requires [Node.js](https://nodejs.org/) 22 or later, on Windows.

```bash
git clone https://github.com/minlandjackson-sudo/solo-leveling.git
cd solo-leveling
npm install
npm run dev
```

The database is created in `%APPDATA%\Ascendant\data\ascendant.db` and migrated automatically on first launch.

### Build the Windows installer

```bash
npm run build:win
```

The installer is written to `release/`.

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the app with hot reload |
| `npm run build` | Build for production |
| `npm run build:win` | Build and package the Windows installer |
| `npm run typecheck` | Type-check the main and renderer code |
| `npm run lint` / `lint:fix` | Run ESLint |
| `npm run format` | Format code with Prettier |
| `npm run icons` | Regenerate `icon.png` / `icon.ico` from `resources/logo.svg` |

## Architecture

```
ascendant/
├── electron/
│   ├── main/
│   │   ├── database/   # SQLite connection, migrations, repositories, IPC dispatch
│   │   ├── storage/    # Sandboxed file storage in the app-data folder
│   │   └── backup/     # Backup archive builder
│   └── preload/        # Typed window.ascendant API (contextBridge)
├── shared/             # Types shared by main and renderer (DTOs, config)
├── resources/          # Logo and app icons
├── scripts/            # Build helpers (icon generator)
└── src/                # React renderer
    ├── app/            # Route map and app-level pages
    ├── components/     # Sidebar, top bar, dashboard widgets, search, settings, toasts
    ├── layouts/        # Classic, Top Nav, Compact Rail and HUD layouts
    ├── modules/        # Features, each with components/hooks/pages/services/store/types
    ├── config/         # App config, themes, feature flags
    ├── store/          # Global Zustand stores
    └── styles/         # Tailwind and design tokens
```

- **Security:** context isolation on, Node integration off. The renderer can only reach the database through a whitelist of named operations (`electron/main/database/dispatch.ts`).
- **Migrations:** each schema change is appended to `electron/main/database/migrations.ts`. Applied migrations are tracked in SQLite's `user_version`.
- **Navigation:** `src/app/navigation.tsx` is the single source for the sidebar, routes, page titles and `Ctrl+1…9` shortcuts.
- **Layouts:** `src/layouts/` holds four layouts (Classic, Top Nav, Compact Rail, HUD). They share one `useShell()` hook, so routes, shortcuts and dialogs behave the same in every layout.
- **Custom backgrounds:** the chosen image is copied into the app-data folder and served through a private `ascendant-media://` protocol that only reads from that folder. The renderer never sees a file path.

## Roadmap

1. **Foundation**: working database, zero type and lint errors, rebrand, CI ✅
2. **Design system**: premium themes, 4 switchable layouts, custom background with blend controls ✅
3. **Core loop**: quests (with penalty quests), habits, focus timer as proof, journal
4. **Progression**: skill tree, challenges generated from your data, party rewards, live statistics
5. **Showcase**: demo mode, Windows installer, screenshots

## License

Released under the [MIT License](LICENSE).
