# CLAUDE.md — Project Hours PSG

## Project Overview

Web application for tracking ICT project hours at Psychiatrie St.Gallen (PSG). Staff members log hours per project, month, type (Internal/External), and role (Team Member/Project Lead). Built as a minimal, self-contained stack with no external dependencies.

**Language:** German (de) — all UI text, variable names in comments, and data are in German.
**Year scope:** 2026 (hardcoded month range January–December 2026).

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | Single HTML file (`index.html`) — vanilla JS, CSS Grid, Fetch API |
| Backend  | Single PHP file (`api.php`) — procedural, PDO for DB access |
| Database | SQLite 3 (`database.db`) — file-based, auto-initialized on first request |

No build tools, no package manager, no frameworks, no TypeScript.

## File Structure

```
project-hours-psg/
├── index.html      # SPA frontend (HTML + CSS + JS, ~620 lines)
├── api.php         # REST API backend (~226 lines)
├── database.db     # SQLite database (auto-created by api.php)
├── old/            # Archived earlier version
│   └── PSG_ICT_Projektstunden_2026.html
├── LICENSE         # Apache 2.0
└── README.md
```

## API Design

Single endpoint `api.php` with query parameter routing:

| Route               | Method | Description              |
|---------------------|--------|--------------------------|
| `?type=users`       | GET    | List all users           |
| `?type=projects`    | GET    | List all projects        |
| `?type=entries`     | GET    | List all hour entries    |
| `?type=users`       | POST   | Create a user            |
| `?type=projects`    | POST   | Create a project         |
| `?type=entries`     | POST   | Create an hour entry     |
| `?type=users&id=X`  | DELETE | Delete a user            |
| `?type=projects&id=X` | DELETE | Delete a project      |
| `?type=entries&id=X`| DELETE | Delete an hour entry     |

- All responses are JSON.
- CORS is fully open (`*`) — intended for testing only.
- Entry IDs use a custom format: `e_[microtime]_[random hex]`.

## Database Schema

```sql
users    (id INTEGER PK, name TEXT UNIQUE, category TEXT)
projects (id INTEGER PK, name TEXT UNIQUE)
entries  (id TEXT PK, user_name TEXT, category TEXT, project_name TEXT,
          month TEXT, type TEXT, role TEXT, hours REAL, created_at DATETIME)
```

- `month` is stored as `YYYY-MM` (e.g., `2026-03`).
- `type` values: `Intern`, `Extern`.
- `role` values: `Projektmitarbeit`, `Projektleitung`.
- Default users (26) and projects (8) are auto-inserted on first run if tables are empty.

## Development Setup

1. Serve the project directory with any PHP-enabled web server (Apache, Nginx + php-fpm, or `php -S localhost:8000`).
2. `database.db` is created automatically on the first API request.
3. No install steps, no dependencies to fetch.

## Code Conventions

- **No frameworks or libraries** — keep it vanilla JS and plain PHP.
- **Single-file architecture** — frontend is one self-contained HTML file; backend is one PHP file.
- **German UI text** — all user-facing strings are in German.
- **PDO prepared statements** — always use parameterized queries; never interpolate user input into SQL.
- **HTML escaping** — use the `esc()` helper in the frontend to prevent XSS.
- **Client-side CSV export** — generation happens in the browser with BOM prefix for Excel compatibility and German number formatting (comma as decimal separator).
- **Console logging** — `console.log` calls exist for debugging; acceptable in this project.

## Security Notes

- No authentication or authorization is implemented.
- CORS is set to `*` (testing mode).
- PHP error display is enabled (`error_reporting(E_ALL)`, `display_errors On` implied).
- These are known trade-offs for an internal-use tool — do not expose to the public internet without hardening.

## Testing

No automated tests exist. Manual testing via browser is the current approach.

## Common Tasks

**Add a new default user:** Edit the `$defaultUsers` array in `api.php` (line ~47).
**Add a new default project:** Edit the `$defaultProjects` array in `api.php` (line ~78).
**Change the year:** Update the month-generation loop in `initMonths()` inside `index.html` and the corresponding display logic.
