# Contributing to Ascendant

Thanks for your interest in contributing! This guide explains how to get set up and how to submit changes.

## Getting set up

1. Fork the repository and clone your fork.
2. Install dependencies (this also fetches the SQLite binary for Electron):

   ```bash
   npm install
   cp .env.example .env
   ```

   The database is created and migrated automatically the first time the app starts.

3. Start the app in development mode:

   ```bash
   npm run dev
   ```

## Making changes

- Create a branch from `main` with a descriptive name, such as `feat/quest-rewards` or `fix/sidebar-collapse`.
- Keep each pull request focused on one change.
- Follow the existing structure: feature code lives in `src/modules/<feature>/` with its own `components`, `hooks`, `services`, `store`, `types` and `utils` folders.
- Never commit `.env` or database files.

## Before you open a pull request

Run these and make sure they pass:

```bash
npm run lint
npm run typecheck
npm run format
```

## Commit messages

Use short, imperative messages. [Conventional Commits](https://www.conventionalcommits.org/) prefixes are welcome:

```
feat: add daily quest streak bonus
fix: keep sidebar state after restart
docs: update installation steps
```

## Reporting bugs and requesting features

Open an issue using the bug report or feature request template. Include steps to reproduce, what you expected, what happened, and your OS and app version.

## Code of Conduct

By taking part in this project you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).
