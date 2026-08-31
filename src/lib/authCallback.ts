export interface AuthCallbackState {
  /** True when the URL looks like a Supabase email/auth redirect. */
  pending: boolean
  /** True when the URL explicitly marks a password-recovery link. */
  recovery: boolean
  /** Auth error passed back in the URL query/hash. */
  error: string | null
}

function decodeAuthError(value: string): string {
  try {
    return decodeURIComponent(value.replace(/\+/g, ' '))
  } catch {
    return value
  }
}

/** Inspect the current URL for Supabase auth callback tokens or errors. */
export function readAuthCallback(): AuthCallbackState {
  const hash = window.location.hash.replace(/^#/, '')
  const hashParams = new URLSearchParams(hash)
  const queryParams = new URLSearchParams(window.location.search)

  const errorDesc =
    hashParams.get('error_description') ?? queryParams.get('error_description')
  if (errorDesc) {
    return {
      pending: false,
      recovery: false,
      error: decodeAuthError(errorDesc),
    }
  }

  const recovery =
    hashParams.get('type') === 'recovery' ||
    queryParams.get('type') === 'recovery'

  const pending =
    recovery ||
    !!queryParams.get('code') ||
    hashParams.has('access_token')

  return { pending, recovery, error: null }
}
