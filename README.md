# Notes App — Runtimes & Setup

This repository contains a small SPA notes app (frontend + backend). Below are the concrete runtimes, engines and tools used to run and develop the project, plus quick run instructions.

## Required runtimes / tools (recommended exact versions)

- Node.js 18.17.1 (LTS) — used to run the frontend (Vite + React)
- npm 9.6.7 (bundled with Node.js 18.x)
- Python 3.11.x — used to run the backend (FastAPI + SQLAlchemy)
- PostgreSQL 14 (or newer) — relational database used by the backend
- Git — for version control
- A POSIX-compatible shell for the provided `script.sh` (Git Bash on Windows, WSL, macOS Terminal, or Linux shell)

These exact versions are recommended because the project dependencies were validated against Node 18.x and Python 3.11. If you use different versions, the app may still work, but you may encounter incompatibilities.

## Project-specific dependency versions

- Frontend (see `frontend/package.json`):
  - React 19.1.1
  - Vite 7.1.7
  - Tailwind CSS 4.1.16

- Backend (see `backend/requirements.txt`):
  - FastAPI 0.120.1
  - SQLAlchemy 2.0.44
  - Uvicorn 0.38.0
  - pydantic 2.12.3

## Quick start (development)

1. Clone the repository and cd to the project root:

```bash
git clone https://github.com/hirelens-challenges/deUrquiza-b2d7db.git my-app
cd my-app
```

2. Start the full stack using the provided script (recommended in a POSIX shell such as Git Bash or WSL on Windows):

```bash
chmod +x script.sh
./script.sh
```

The `script.sh` script will:
- install frontend dependencies and run the Vite dev server (default: http://localhost:5173; may auto-switch to http://localhost:5174 if 5173 is taken)
- set up a Python virtual environment under `backend/venv`, install backend requirements, create DB tables
- start the FastAPI backend (uvicorn) on port 8000 by default

3. Alternatively, run the backend and frontend manually.

Frontend (in one terminal):

```bash
cd frontend
npm install
npm run dev
```

Backend (in another terminal):

```bash
cd backend
python -m venv venv
source venv/bin/activate
python -m pip install -r requirements.txt
python - <<'PY'
from config.database import Base, engine
Base.metadata.create_all(bind=engine)
print('Database created')
PY
uvicorn main:app --reload
```

## Database configuration

The backend DB connection string is defined in `backend/config/database.py` by the `DATABASE_URL` environment variable (with a sensible default). By default it points to:

```
postgresql://postgres:1234@localhost:5432/enoters_db
```

Make sure PostgreSQL is running and that the database and user exist (or set `DATABASE_URL` to a connection string matching your environment). You can use a `.env` file in the `backend/` folder with:

```
DATABASE_URL=postgresql://postgres:1234@localhost:5432/enoters_db
SQLALCHEMY_ECHO=false
```

The engine uses `pool_pre_ping` to recycle stale connections.

## New features

- Dark mode toggle in header, Tailwind dark theme across UI.
- Search notes (`GET /notes/search?q=...`) with optional filters:
  - `state` (values: `active` or `archived`)
  - `category_id`
  - `skip`, `limit` (pagination)
  - `sort` (`updated_desc`, `created_desc`, `title_asc`)
- Stats endpoint (`GET /notes/stats`): totals and per-category counts.
- Add categories to a note while editing (`POST /notes/addCategory/{note_id}/{category_id}`) and remove existing ones.

UI updates include: a search bar in the header, sort selector, category add/remove in the note editor, and improved visual polish.

## Notes & troubleshooting

- If you run the script on Windows, prefer running it from Git Bash or WSL so the Bash script works as intended. The script tries to open a new terminal window to show seeder output (platform-dependent).
- If you don't see seeded rows in pgAdmin, confirm pgAdmin is connected to the same Postgres host/port/DB from `backend/config/database.py`.
- If you need a different Node or Python version, use nvm/pyenv to install/manage versions locally.
