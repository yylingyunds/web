import { createClient } from '@supabase/supabase-js'

// 从环境变量或配置中获取Supabase配置
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase配置缺失，请检查环境变量')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

