/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DASHSCOPE_API_KEY?: string
  readonly VITE_DASHSCOPE_MODEL?: string
  readonly VITE_AMAP_API_KEY?: string
  readonly VITE_XFYUN_APP_ID?: string
  readonly VITE_XFYUN_API_KEY?: string
  readonly VITE_XFYUN_API_SECRET?: string
  readonly VITE_SUPABASE_URL?: string
  readonly VITE_SUPABASE_ANON_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

