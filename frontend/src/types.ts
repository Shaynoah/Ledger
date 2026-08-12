export type CategoryType = 'fixed' | 'percent'

export interface Category {
  id: string
  name: string
  type: CategoryType
  value: number
}

export interface ExtraIncome {
  id: string
  label: string
  amount: number
}

export interface SavingsGoal {
  type: CategoryType
  value: number
}

export interface Task {
  id: string
  text: string
  categoryId: string | null
  done: boolean
  doneDate: string | null
}

export interface MonthData {
  salary: number
  savingsGoal: SavingsGoal
  extraIncomes: ExtraIncome[]
  categories: Category[]
  tasks: Task[]
}

export type BalanceState = 'idle' | 'ok' | 'warn' | 'over'

export function emptySavingsGoal(): SavingsGoal {
  return { type: 'fixed', value: 0 }
}

export function emptyMonth(): MonthData {
  return {
    salary: 0,
    savingsGoal: emptySavingsGoal(),
    extraIncomes: [],
    categories: [],
    tasks: [],
  }
}

/** Ensure older API payloads still work. */
export function normalizeMonth(raw: Partial<MonthData> | null | undefined): MonthData {
  return {
    salary: raw?.salary ?? 0,
    savingsGoal: {
      type: raw?.savingsGoal?.type === 'percent' ? 'percent' : 'fixed',
      value: Math.max(0, raw?.savingsGoal?.value ?? 0),
    },
    extraIncomes: raw?.extraIncomes ?? [],
    categories: raw?.categories ?? [],
    tasks: raw?.tasks ?? [],
  }
}

export function totalExtraIncome(month: MonthData): number {
  return month.extraIncomes.reduce((sum, e) => sum + (e.amount || 0), 0)
}

/** Ring-fenced savings — taken from salary before budget lines. */
export function savingsAmount(month: MonthData): number {
  const { salary, savingsGoal } = month
  if (salary <= 0 || savingsGoal.value <= 0) return 0
  if (savingsGoal.type === 'percent') {
    return Math.min(salary, Math.round((salary * savingsGoal.value) / 100))
  }
  return Math.min(salary, savingsGoal.value)
}

/** Salary left for categories after savings (extras never included). */
export function availableToBudget(month: MonthData): number {
  return Math.max(0, month.salary - savingsAmount(month))
}

/**
 * Budget lines (% and fixed) are planned against salary for % math,
 * but capped by available-to-budget (salary minus savings).
 * Extra income is a separate pot — never drawn down by categories or tasks.
 */
export function categoryAmount(cat: Category, salary: number): number {
  if (cat.type === 'percent') {
    return Math.round((salary * cat.value) / 100)
  }
  return cat.value
}

export function totalAllocated(month: MonthData): number {
  return month.categories.reduce(
    (sum, c) => sum + categoryAmount(c, month.salary),
    0,
  )
}

/** Spendable salary left after savings + budget allocations (extras not deducted). */
export function balanceRemainder(month: MonthData): number {
  return availableToBudget(month) - totalAllocated(month)
}

export function isOverBudget(
  salary: number,
  categories: Category[],
  budgetCeiling?: number,
): boolean {
  const allocated = categories.reduce((sum, c) => sum + categoryAmount(c, salary), 0)
  const ceiling = budgetCeiling ?? salary
  if (ceiling <= 0) return allocated > 0
  return allocated > ceiling
}

/** Max value a category may take without pushing allocations over the budget ceiling. */
export function maxCategoryValue(
  categories: Category[],
  salary: number,
  categoryId: string,
  type: CategoryType,
  budgetCeiling?: number,
): number {
  const current = categories.find((c) => c.id === categoryId)
  if (!current) return 0

  const others = categories
    .filter((c) => c.id !== categoryId)
    .reduce((sum, c) => sum + categoryAmount(c, salary), 0)

  const ceiling = budgetCeiling ?? salary
  const room = Math.max(0, ceiling - others)

  if (type === 'fixed') {
    return room
  }

  if (salary <= 0) return 0
  return Math.min(100, Math.floor((room / salary) * 100))
}

export function balanceState(month: MonthData): BalanceState {
  const allocated = totalAllocated(month)
  const saved = savingsAmount(month)
  if (month.salary <= 0 && allocated <= 0 && saved <= 0) return 'idle'
  const rem = balanceRemainder(month)
  const available = availableToBudget(month)
  if (rem < 0) return 'over'
  if (rem === 0 && available > 0) return 'ok'
  if (available > 0 && rem / available < 0.05) return 'warn'
  return 'idle'
}

export function formatKes(n: number): string {
  return new Intl.NumberFormat('en-KE', {
    style: 'currency',
    currency: 'KES',
    maximumFractionDigits: 0,
  }).format(n)
}

export function currentMonthKey(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

export function formatMonthLabel(key: string): string {
  const [y, m] = key.split('-').map(Number)
  const date = new Date(y, m - 1, 1)
  return date.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

export function accountNo(key: string): string {
  return `ACCT NO. SHA-${key}`
}

export function todayStamp(): string {
  const d = new Date()
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${dd}.${mm}.${yyyy}`
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

export interface MonthSnapshotStats {
  monthKey: string
  label: string
  salary: number
  savings: number
  available: number
  allocated: number
  remainder: number
  usedPct: number
  extrasEarned: number
  extrasCount: number
  topCategory: { name: string; amount: number; sharePct: number } | null
  tasksDone: number
  tasksTotal: number
  tasksPct: number
  categoryCount: number
  state: BalanceState
  headline: string
  blurb: string
}

export function buildMonthSnapshot(month: MonthData, monthKey: string): MonthSnapshotStats {
  const allocated = totalAllocated(month)
  const savings = savingsAmount(month)
  const available = availableToBudget(month)
  const remainder = balanceRemainder(month)
  const extrasEarned = totalExtraIncome(month)
  const state = balanceState(month)
  const usedPct =
    available > 0
      ? Math.min(999, Math.round((allocated / available) * 100))
      : allocated > 0
        ? 100
        : 0

  let topCategory: MonthSnapshotStats['topCategory'] = null
  if (month.categories.length > 0 && month.salary >= 0) {
    const ranked = [...month.categories]
      .map((c) => ({
        name: c.name.trim() || 'Untitled',
        amount: categoryAmount(c, month.salary),
      }))
      .sort((a, b) => b.amount - a.amount)
    const top = ranked[0]
    if (top && top.amount > 0) {
      topCategory = {
        name: top.name,
        amount: top.amount,
        sharePct:
          allocated > 0 ? Math.round((top.amount / allocated) * 100) : 0,
      }
    }
  }

  const tasksDone = month.tasks.filter((t) => t.done).length
  const tasksTotal = month.tasks.length
  const tasksPct =
    tasksTotal > 0 ? Math.round((tasksDone / tasksTotal) * 100) : 0

  const headlines: Record<BalanceState, string> = {
    idle: 'Month in progress',
    ok: 'Books closed clean',
    warn: 'Running tight',
    over: 'Over the line',
  }

  const blurbs: Record<BalanceState, string> = {
    idle:
      month.salary <= 0
        ? 'Set a salary to start shaping this month’s story.'
        : savings > 0
          ? 'Savings set aside — keep shaping what’s left to spend.'
          : 'Salary still has room — keep shaping the plan.',
    ok:
      savings > 0
        ? 'Savings ring-fenced and the rest fully planned. Extras stayed aside.'
        : 'Every salary shilling has a home. Extras stayed aside.',
    warn: 'Almost all spendable salary is spoken for. Watch the last stretch.',
    over:
      'Allocations passed what’s left after savings. Trim a line before the month settles.',
  }

  return {
    monthKey,
    label: formatMonthLabel(monthKey),
    salary: month.salary,
    savings,
    available,
    allocated,
    remainder,
    usedPct,
    extrasEarned,
    extrasCount: month.extraIncomes.filter((e) => e.amount > 0).length,
    topCategory,
    tasksDone,
    tasksTotal,
    tasksPct,
    categoryCount: month.categories.length,
    state,
    headline: headlines[state],
    blurb: blurbs[state],
  }
}

