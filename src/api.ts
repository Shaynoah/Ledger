import { supabase } from './lib/supabase'
import { emptyMonth, normalizeMonth, type MonthData } from './types'

async function requireUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser()
  if (error) throw new Error(error.message)
  if (!data.user) throw new Error('Not signed in.')
  return data.user.id
}

export async function fetchMonthIndex(): Promise<string[]> {
  const userId = await requireUserId()
  const { data, error } = await supabase
    .from('months')
    .select('month_key')
    .eq('user_id', userId)
    .order('month_key', { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []).map((row) => row.month_key as string)
}

export async function fetchMonth(key: string): Promise<MonthData> {
  const userId = await requireUserId()
  const { data, error } = await supabase
    .from('months')
    .select('data')
    .eq('user_id', userId)
    .eq('month_key', key)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return emptyMonth()
  return normalizeMonth(data.data as Partial<MonthData>)
}

export async function saveMonth(key: string, month: MonthData): Promise<MonthData> {
  const userId = await requireUserId()
  const payload = normalizeMonth(month)

  const { data, error } = await supabase
    .from('months')
    .upsert(
      {
        user_id: userId,
        month_key: key,
        data: payload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,month_key' },
    )
    .select('data')
    .single()

  if (error) throw new Error(error.message)
  return normalizeMonth(data.data as Partial<MonthData>)
}
