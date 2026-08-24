import json
from pathlib import Path

from models import LedgerStore, MonthData

DATA_DIR = Path(__file__).parent / "data"
DATA_FILE = DATA_DIR / "ledger.json"


def _empty_store() -> LedgerStore:
    return LedgerStore()


def load_store() -> LedgerStore:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists():
        store = _empty_store()
        save_store(store)
        return store
    with DATA_FILE.open("r", encoding="utf-8") as f:
        raw = json.load(f)
    return LedgerStore.model_validate(raw)


def save_store(store: LedgerStore) -> None:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with DATA_FILE.open("w", encoding="utf-8") as f:
        json.dump(store.model_dump(), f, indent=2)


def ensure_month(store: LedgerStore, key: str) -> MonthData:
    if key not in store.months:
        store.months[key] = MonthData()
        if key not in store.monthIndex:
            store.monthIndex.append(key)
            store.monthIndex.sort(reverse=True)
        save_store(store)
    return store.months[key]
