# NoteDesk

A cross-platform **desktop** notes app built with Tauri v2, React 18 and Supabase. Notes are persisted in Postgres with row-level security so each user only ever sees their own data. The app ships as a native installer (`.exe` / `.dmg` / `.AppImage`) — it is not a web SPA.

## Stack

| Layer       | Tech                                      | Version |
| ----------- | ----------------------------------------- | ------- |
| Shell       | Tauri                                     | `v2`    |
| Native lang | Rust                                      | `2021`  |
| Frontend    | React + Vite + TypeScript (strict)        | 18 / 5  |
| State       | Zustand                                   | `^4.5`  |
| Router      | react-router-dom (HashRouter)             | `^6.26` |
| Backend     | Supabase (Auth + Postgres + RLS)          | `^2.45` |
| Tests       | Vitest + React Testing Library            | `^2.1`  |
| Lint        | ESLint 9 flat config + typescript-eslint  | `^9.11` |

## Prerequisites

You need a working Tauri v2 toolchain for your OS:

- **Node.js 20+** and npm
- **Rust** (stable, `rustup`) with the default toolchain
- A Supabase project (free tier works)

Platform-specific system dependencies:

- **macOS**: Xcode Command Line Tools (`xcode-select --install`)
- **Windows**: Microsoft C++ Build Tools + WebView2 (pre-installed on Win11)
- **Linux (Debian/Ubuntu)**:
  ```bash
  sudo apt update
  sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \
    libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
  ```

See [Tauri v2 prerequisites](https://tauri.app/start/prerequisites/) for full platform notes.

## Local setup

```bash
# 1. Clone the repo and enter the project
git clone <repo-url>
cd notedesk

# 2. Install JS deps
npm install

# 3. Provide Supabase credentials
cp .env.example .env
# then edit .env and set:
#   VITE_SUPABASE_URL
#   VITE_SUPABASE_ANON_KEY

# 4. Create the schema in Supabase
#    Open Supabase SQL editor and run supabase/migrations/001_notes.sql

# 5. Run the desktop app in dev mode
npm run dev
```

`npm run dev` boots Vite on `http://localhost:5173` and launches a native window through `tauri dev`. Hot reload works for both React and Rust (Rust rebuilds on save).

## Scripts

| Script           | What it does                                         |
| ---------------- | ---------------------------------------------------- |
| `npm run dev`    | Start the full desktop app (`tauri dev` + Vite HMR)  |
| `npm run build`  | Build a release installer (`tauri build`)            |
| `npm run lint`   | ESLint + `tsc --noEmit` (strict type check)          |
| `npm run test`   | Vitest unit tests                                    |

## Build an installer

```bash
npm run build
```

Artifacts land in `src-tauri/target/release/bundle/`:

- **macOS** → `bundle/dmg/*.dmg` and `bundle/macos/*.app`
- **Windows** → `bundle/msi/*.msi` and `bundle/nsis/*.exe`
- **Linux** → `bundle/appimage/*.AppImage` and `bundle/deb/*.deb`

You can only build installers for the OS you are running on (cross-compilation is possible but out of scope here).

## Environment variables

All frontend envs must be prefixed with `VITE_` to be inlined by Vite:

| Variable                  | Required | Description                                              |
| ------------------------- | -------- | -------------------------------------------------------- |
| `VITE_SUPABASE_URL`       | ✓        | Supabase project URL                                     |
| `VITE_SUPABASE_ANON_KEY`  | ✓        | Supabase public anon key — safe with RLS enabled         |

### Why is the anon key shipped in the client?

The Supabase anon key is a **public** JWT that only grants access to data rows your Row-Level Security policies explicitly allow. Every policy in `supabase/migrations/001_notes.sql` checks `auth.uid() = user_id`, so an unauthenticated caller cannot read or modify anything. If later you need secrets that must _never_ reach the client (Stripe keys, service role key, third-party APIs), add a small backend (Supabase Edge Function or a Rust Tauri command that talks to your own server) and proxy the call there.

## Tauri commands

The Rust side exposes two commands (see `src-tauri/src/commands/`):

- `get_app_info()` → `{ version, platform }`
- `save_local_config(config: string)` / `load_local_config()` → persists a small JSON blob under the OS-specific `app_data_dir` (e.g. `~/Library/Application Support/com.notedesk.app/user-config.json`). Input is validated as JSON before hitting the disk.

Call them from the frontend via `src/services/tauriCommands.ts`.

## Project layout

See the tree at the top of the repo. Key points:

- `src/components` — presentational only, no data fetching
- `src/services` — Supabase client + native command wrappers
- `src/store` — Zustand stores (auth, toast)
- `src/hooks` — custom hooks (`useNotes`)
- `src-tauri/src/commands` — one Rust module per command domain
- `src-tauri/capabilities/main.json` — Tauri v2 permissions allowlist

## Testing

```bash
npm run test
```

Example test: `src/hooks/useNotes.test.ts` mocks `notesService` and verifies the hook's load / error / create / delete flows.

## License

MIT
