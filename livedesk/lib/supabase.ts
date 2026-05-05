import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ximnllrtpyzagfsnsxum.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhpbW5sbHJ0cHl6YWdmc25zeHVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzc2MDgyMTQsImV4cCI6MjA5MzE4NDIxNH0.daRy9RiWZgRrVomsj58V4h6WIQeLzKGvIThLi5_TrgM'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)