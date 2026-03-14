import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://zycysjmusnoxrfuvuzly.supabase.co'
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp5Y3lzam11c25veHJmdXZ1emx5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM0NDQ3NjgsImV4cCI6MjA4OTAyMDc2OH0.xR3OktmXncBSjxGmdshFAFGYRo7igFYvC2-9QLaUywE'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
