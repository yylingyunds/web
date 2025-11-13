// API配置
export interface ApiConfig {
  dashscopeApiKey?: string // 阿里云通义千问API Key
  dashscopeModel?: string // 阿里云通义千问模型：qwen-turbo, qwen-plus, qwen-max, qwen-max-longcontext
  amapApiKey?: string
  xfyunAppId?: string
  xfyunApiKey?: string
  xfyunApiSecret?: string
}

// 从localStorage或环境变量加载API配置
export const getApiConfig = (): ApiConfig => {
  const configStr = localStorage.getItem('apiConfig')
  if (configStr) {
    try {
      return JSON.parse(configStr)
    } catch (e) {
      console.error('解析API配置失败', e)
    }
  }
  
  // 从环境变量获取
  return {
    dashscopeApiKey: import.meta.env.VITE_DASHSCOPE_API_KEY,
    dashscopeModel: import.meta.env.VITE_DASHSCOPE_MODEL || 'qwen-turbo', // 默认使用 qwen-turbo
    amapApiKey: import.meta.env.VITE_AMAP_API_KEY,
    xfyunAppId: import.meta.env.VITE_XFYUN_APP_ID,
    xfyunApiKey: import.meta.env.VITE_XFYUN_API_KEY,
    xfyunApiSecret: import.meta.env.VITE_XFYUN_API_SECRET,
  }
}

// 保存API配置到localStorage
export const saveApiConfig = (config: ApiConfig): void => {
  localStorage.setItem('apiConfig', JSON.stringify(config))
}

