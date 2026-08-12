import type { MonthData } from './types'

const BASE = '/api'

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    ...init,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `Request failed: ${res.status}`)
  }
  return res.json() as Promise<T>
}

export async function fetchMonthIndex(): Promise<string[]> {
  const data = await request<{ months: string[] }>('/months')
  return data.months
}

export async function fetchMonth(key: string): Promise<MonthData> {
  return request<MonthData>(`/months/${key}`)
}

export async function saveMonth(key: string, month: MonthData): Promise<MonthData> {
  return request<MonthData>(`/months/${key}`, {
    method: 'PUT',
    body: JSON.stringify(month),
  })
}
