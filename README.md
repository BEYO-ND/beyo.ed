# Beyon.ed

**Beyon.ed** is a local-first education and academic publication studio built with Next.js. It helps you create, organize, and export professional documents such as textbooks, worksheets, lesson notes, research papers, theses, and reports — with your data stored locally in SQLite.

## What’s inside

- **Dashboard** — quick-create presets, recent documents, and workspace overview.
- **Education Studio** — space for educational content workflows (lessons, worksheets, exams, guides).
- **Academic Publishing** — publication tracking and academic document workflows.
- **Document Editor** — Tiptap-based rich text editor for structured documents.
- **Templates** — reusable document templates.
- **Library** — browse and manage your documents.
- **Assets** — manage images/files used in documents.
- **Exports & Publishing** — export documents (PDF/DOCX/HTML flows) and track exports.
- **Settings** — local workspace preferences.

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tiptap** editor
- **Tailwind CSS 4**
- **SQLite** via `@libsql/client` (local file, WAL mode)
- **Framer Motion**, **Lucide** icons

## Getting started

### Prerequisites

- Node.js 20+
- npm (or yarn/pnpm/bun)

### Install

```bash
npm install
```

### Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Local data & database

By default, Beyon.ed stores its SQLite database at:

```text
./data/beyon.db
```

The `data/` directory is created automatically on first run.

To use a custom database location, set:

```bash
export BEYOND_DB_PATH="file:/absolute/path/to/beyon.db"
```

> The `data/` folder is gitignored.

## Scripts

```bash
npm run dev    # start development server
npm run build  # production build
npm run start  # start production server
npm run lint   # run eslint
```

## Project structure

```text
src/
  app/                 # Next.js app routes (UI + API routes)
    (main)/            # App shell workspace pages
    api/               # Local API routes (documents, templates, exports, etc.)
  components/          # Editor, shell, UI components
  lib/                 # DB, API client, types, exporters, utilities
```

## Status

Beyon.ed is under active development. See `todo.md` for the completion roadmap.
