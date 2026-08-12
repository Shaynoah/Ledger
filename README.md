# Expenditure Ledger

Personal monthly budget planner styled as a passbook/ledger. React + Vite + TypeScript frontend, FastAPI Python backend, Tailwind CSS with custom theme tokens, Framer Motion for the ink-stamp interaction.

## Run

**Backend** (venv lives at project root):

```bash
.\venv\Scripts\activate
pip install -r backend\requirements.txt
cd backend
uvicorn main:app --reload --port 8000
```

**Frontend** (from `frontend/`):

```bash
npm install
npm run dev
```

Open http://localhost:5175 — Vite proxies `/api` to the Python server (port 5175 avoids clashes with other local apps on 5173).

## Palette

| Token | Hex | Role |
|-------|-----|------|
| paper | `#E4D9BC` | Aged manila passbook stock |
| ink | `#14233A` | Iron-gall fountain-pen navy |
| stamp | `#9C1F2B` | Rubber office-stamp carmine |
| credit | `#1A5C48` | Bank ledger bottle green |
| warn | `#A67C00` | Ochre caution ink |
