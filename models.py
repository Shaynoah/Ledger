from typing import Literal
from pydantic import BaseModel, Field


class Category(BaseModel):
    id: str
    name: str
    type: Literal["fixed", "percent"]
    value: float = 0


class Task(BaseModel):
    id: str
    text: str
    categoryId: str | None = None
    done: bool = False
    doneDate: str | None = None


class ExtraIncome(BaseModel):
    id: str
    label: str = ""
    amount: float = 0


class SavingsGoal(BaseModel):
    type: Literal["fixed", "percent"] = "fixed"
    value: float = 0


class MonthData(BaseModel):
    salary: float = 0
    savingsGoal: SavingsGoal = Field(default_factory=SavingsGoal)
    extraIncomes: list[ExtraIncome] = Field(default_factory=list)
    categories: list[Category] = Field(default_factory=list)
    tasks: list[Task] = Field(default_factory=list)


class LedgerStore(BaseModel):
    months: dict[str, MonthData] = Field(default_factory=dict)
    monthIndex: list[str] = Field(default_factory=list)
