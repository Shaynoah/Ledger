from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from models import MonthData
from storage import ensure_month, load_store, save_store

app = FastAPI(title="Expenditure Ledger API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/months")
def list_months():
    store = load_store()
    return {"months": store.monthIndex}


@app.get("/api/months/{month_key}")
def get_month(month_key: str):
    if len(month_key) != 7 or month_key[4] != "-":
        raise HTTPException(status_code=400, detail="Month key must be YYYY-MM")
    store = load_store()
    month = ensure_month(store, month_key)
    return month


@app.put("/api/months/{month_key}")
def put_month(month_key: str, body: MonthData):
    if len(month_key) != 7 or month_key[4] != "-":
        raise HTTPException(status_code=400, detail="Month key must be YYYY-MM")
    store = load_store()
    store.months[month_key] = body
    if month_key not in store.monthIndex:
        store.monthIndex.append(month_key)
        store.monthIndex.sort(reverse=True)
    save_store(store)
    return store.months[month_key]


@app.delete("/api/months/{month_key}")
def delete_month(month_key: str):
    store = load_store()
    if month_key not in store.months:
        raise HTTPException(status_code=404, detail="Month not found")
    del store.months[month_key]
    store.monthIndex = [m for m in store.monthIndex if m != month_key]
    save_store(store)
    return {"ok": True}
