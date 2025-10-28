import { createClient } from '@supabase/supabase-js'

// Use environment variables with fallback to hardcoded values
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://nipuwcfdteyanprssquh.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5pcHV3Y2ZkdGV5YW5wcnNzcXVoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA5MTI1NzAsImV4cCI6MjA3NjQ4ODU3MH0.Pc5nIo1e5e6DJIHaReEiu3Q0UhvhdUErOhp2ygY-U2Q'

console.log('Supabase credentials:', {
  url: supabaseUrl ? 'Set' : 'Not set',
  key: supabaseAnonKey ? 'Set' : 'Not set'
})

export const supabase = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true
    },
    realtime: {
      params: {
        eventsPerSecond: 10
      }
    }
  }
)

// Test connection on startup
supabase.from('child_mood').select('count').limit(1).then(
  () => console.log('✅ Supabase connection successful'),
  (error) => console.error('❌ Supabase connection failed:', error)
)

// Helper to handle auth errors
export const handleAuthError = (error: Error) => {
  if (error.message.includes('rate limit')) {
    return 'Too many attempts. Please try again later.'
  }
  return error.message
} 