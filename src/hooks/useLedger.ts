import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchMonth, fetchMonthIndex, saveMonth } from '../api'
import {
  currentMonthKey,
  emptyMonth,
  normalizeMonth,
  type MonthData,
} from '../types'

export function useLedger(enabled = true) {
  const [monthKey, setMonthKey] = useState(currentMonthKey)
  const [month, setMonth] = useState<MonthData>(emptyMonth())
  const [monthIndex, setMonthIndex] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const hydrated = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const requestId = useRef(0)

  const refreshIndex = useCallback(async () => {
    if (!enabled) return
    try {
      const months = await fetchMonthIndex()
      setMonthIndex(months)
    } catch {
      /* index refresh is best-effort */
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      setMonth(emptyMonth())
      setMonthIndex([])
      setError(null)
      hydrated.current = false
      return
    }

    const id = ++requestId.current
    hydrated.current = false
    setLoading(true)
    setError(null)

    fetchMonth(monthKey)
      .then((data) => {
        if (id !== requestId.current) return
        setMonth(normalizeMonth(data))
        setLoading(false)
        hydrated.current = true
        void refreshIndex()
      })
      .catch((err: Error) => {
        if (id !== requestId.current) return
        setError(err.message || 'Could not open this month.')
        setMonth(emptyMonth())
        setLoading(false)
        hydrated.current = true
      })
  }, [monthKey, refreshIndex, enabled])

  useEffect(() => {
    if (!enabled || !hydrated.current || loading) return

    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setSaving(true)
      saveMonth(monthKey, month)
        .then(() => refreshIndex())
        .catch((err: Error) => setError(err.message || 'Autosave failed.'))
        .finally(() => setSaving(false))
    }, 400)

    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [month, monthKey, loading, refreshIndex, enabled])

  const updateMonth = useCallback((updater: (prev: MonthData) => MonthData) => {
    setMonth((prev) => updater(prev))
  }, [])

  return {
    monthKey,
    setMonthKey,
    month,
    updateMonth,
    monthIndex,
    loading,
    error,
    saving,
  }
}
