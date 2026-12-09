<div align="center">

# SOLO LEVELING

**Transform your life into an RPG game where every action earns XP, unlocks skills, and levels up the player.**

[![CI](https://github.com/minlandjackson-sudo/solo-leveling/actions/workflows/ci.yml/badge.svg)](https://github.com/minlandjackson-sudo/solo-leveling/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
![Electron](https://img.shields.io/badge/Electron-31-47848F?logo=electron&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Platforms](https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-lightgrey)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

</div>

---

A cross-platform, local-first desktop app that turns personal growth into a game. Your data stays on your machine in an embedded SQLite database, and the optional AI mentor runs fully offline through [Ollama](https://ollama.com/).

## Features

- **Player profile**: levels, XP and stats that grow as you complete real-life actions
- **Campaigns**: long-term goals broken into quests
- **Collections**: an inventory of unlockable items with rarity, favorites, search and filters
- **Timeline**: a history of everything you've achieved
- **Statistics**: charts that track your progress over time
- **Identity**: define who you want to become
- **Local AI mentor**: on-device guidance with Ollama, no cloud needed
- **Polished desktop UI**: themes, command search, a collapsible sidebar, notifications and automatic backups

## Tech stack

| Layer | Technology |
|---|---|
| Desktop runtime | Electron |
| UI | React 18, Tailwind CSS, shadcn/ui, Framer Motion |
| Language | TypeScript |
| Build | Vite + electron-vite |
| State | Zustand |
| Database | SQLite with Prisma |
| Local AI | Ollama |
| Charts | Recharts |
| Packaging | Electron Builder |

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or later (with npm 9 or later)
- [Ollama](https://ollama.com/) (optional, for AI features)

### Installation

```bash
git clone https://github.com/minlandjackson-sudo/solo-leveling.git
cd solo-leveling
npm install
cp .env.example .env
npm run db:generate
npm run db:push
```

### Run in development

```bash
npm run dev
```

### Build installers

```bash
npm run build:win    # Windows (NSIS installer)
npm run build:mac    # macOS (DMG)
npm run build:linux  # Linux (AppImage, deb)
```

Installers are written to `release/`.

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start the app with hot reload |
| `npm run build` | Build for production |
| `npm run build:win` / `:mac` / `:linux` | Build and package for a platform |
| `npm run lint` | Run ESLint with auto-fix |
| `npm run format` | Format code with Prettier |
| `npm run typecheck` | Type-check the main and renderer code |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:push` | Push the schema to the database |
| `npm run db:migrate` | Create and apply a migration |
| `npm run db:studio` | Open Prisma Studio |

## Project structure

```
solo-leveling/
├── electron/
│   ├── main/            # Main process: windows, IPC, storage, backups
│   └── preload/         # Secure contextBridge API for the renderer
├── shared/              # Code shared by main and renderer (config, backup)
├── prisma/
│   └── schema.prisma    # Database schema
├── src/                 # React renderer
│   ├── components/      # App shell: sidebar, topbar, search, settings, toasts
│   ├── config/          # App config, themes, feature flags, validation
│   ├── database/        # Connection, repositories, initializer
│   ├── modules/         # Features: campaigns, collections, identity,
│   │                    #           player, statistics, timeline
│   ├── providers/       # React providers
│   ├── services/        # Cross-feature services (search)
│   ├── store/           # Global Zustand stores
│   ├── styles/          # Tailwind and design tokens
│   ├── types/           # Shared TypeScript types
│   └── utils/           # Helpers
└── .github/             # CI workflow and issue/PR templates
```

Each feature in `src/modules/` has the same layout: `components`, `hooks`, `pages`, `services`, `store`, `types` and `utils`.

## Architecture

- **Main process** (`electron/main/`) manages windows, native APIs and IPC handlers.
- **Preload script** (`electron/preload/`) exposes a typed API to the renderer through `contextBridge`.
- **Renderer** (`src/`) is a React app with no direct Node.js access.

Context isolation is on, Node integration is off, and all renderer-to-main communication goes through typed IPC channels.

### Path aliases

| Alias | Path |
|---|---|
| `@/*` | `src/*` |
| `@components/*` | `src/components/*` |
| `@services/*` | `src/services/*` |
| `@store/*` | `src/store/*` |
| `@utils/*` | `src/utils/*` |
| `@config/*` | `src/config/*` |
| `@types/*` | `src/types/*` |
| `@electron/*` | `electron/*` |

## Roadmap

See [TODO.md](TODO.md) for work in progress.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) to get started, and follow the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security issue, see [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE).
