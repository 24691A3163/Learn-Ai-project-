import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    // Return a dummy client or handle it in the UI
    // For now, we return createBrowserClient with empty strings to avoid the crash 
    // but the actual calls will fail. A better way might be to throw a descriptive error or return null.
    // However, createBrowserClient requires strings.
    return createBrowserClient(
      url || 'http://localhost:3000', 
      key || 'missing-key'
    )
  }

  return createBrowserClient(url, key)
}
