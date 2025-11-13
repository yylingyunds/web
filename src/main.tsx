import React from 'react'
import ReactDOM from 'react-dom/client'
import { ConfigProvider } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import 'antd/dist/reset.css'
import App from './App'
import './index.css'

// 全局错误处理：过滤不相关的网络错误
if (typeof window !== 'undefined') {
  // 过滤证书错误和第三方服务的错误
  const originalError = console.error
  console.error = (...args: any[]) => {
    const errorMessage = args.join(' ')
    // 只过滤掉特定的证书错误和第三方服务错误
    if (
      (errorMessage.includes('ERR_CERT_DATE_INVALID') && errorMessage.includes('api.yhchj.com')) ||
      errorMessage.includes('api.yhchj.com/ip')
    ) {
      // 静默处理这些错误，不显示在控制台
      return
    }
    originalError.apply(console, args)
  }

  // 处理未捕获的 Promise 错误
  window.addEventListener('unhandledrejection', (event) => {
    const errorMessage = event.reason?.message || String(event.reason || '')
    // 过滤掉证书相关的错误
    if (
      errorMessage.includes('ERR_CERT_DATE_INVALID') ||
      errorMessage.includes('api.yhchj.com') ||
      (typeof event.reason === 'object' && event.reason?.stack?.includes('api.yhchj.com'))
    ) {
      event.preventDefault() // 阻止错误显示
      return
    }
  })

  // 处理资源加载错误
  window.addEventListener('error', (event) => {
    // 只过滤掉特定的证书错误和第三方服务错误
    const isYhchjError = 
      event.message?.includes('api.yhchj.com') ||
      (event.target as HTMLElement)?.src?.includes('api.yhchj.com') ||
      (event.filename?.includes('api.yhchj.com'))
    
    if (isYhchjError && event.message?.includes('ERR_CERT_DATE_INVALID')) {
      event.preventDefault() // 阻止错误显示
      return
    }
  }, true) // 使用捕获阶段
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider locale={zhCN}>
      <App />
    </ConfigProvider>
  </React.StrictMode>,
)

