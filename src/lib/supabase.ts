import { createClient } from '@supabase/supabase-js'

function cleanEnv(value: unknown): string {
  return String(value ?? '')
    .trim()
    .replace(/^["']|["']$/g, '')
}

const url = cleanEnv(import.meta.env.VITE_SUPABASE_URL)
const anonKey = cleanEnv(import.meta.env.VITE_SUPABASE_ANON_KEY)

if (!url || !anonKey) {
  throw new Error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. Set both in Netlify env vars (or local .env).',
  )
}

if (!/^https?:\/\//i.test(url)) {
  throw new Error(
    `Invalid VITE_SUPABASE_URL (got "${url.slice(0, 40)}"). It must start with https:// — check Netlify env vars.`,
  )
}

export const supabase = createClient(url, anonKey, {
  auth: {
    detectSessionInUrl: true,
    persistSession: true,
    autoRefreshToken: true,
  },
})
