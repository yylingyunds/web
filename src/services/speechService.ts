import { getApiConfig } from '../config/api'
import type { SpeechResult } from '../types'

// 科大讯飞语音识别服务
export class SpeechService {
  private recognition: any = null
  private isListening: boolean = false

  constructor() {
    this.initRecognition()
  }

  // 初始化语音识别
  private initRecognition(): void {
    // 优先使用Web Speech API（浏览器原生）
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      this.recognition = new SpeechRecognition()
      this.recognition.lang = 'zh-CN'
      this.recognition.continuous = false
      this.recognition.interimResults = false
      // 增加超时时间，减少 no-speech 错误
      // 注意：某些浏览器可能不支持这些属性
      try {
        if ('maxAlternatives' in this.recognition) {
          this.recognition.maxAlternatives = 1
        }
      } catch (e) {
        // 忽略不支持的属性
      }
    } else {
      console.warn('浏览器不支持Web Speech API，将使用科大讯飞API')
    }
  }

  // 开始语音识别（使用浏览器原生API）
  async startListening(): Promise<SpeechResult> {
    return new Promise((resolve, reject) => {
      if (!this.recognition) {
        // 如果浏览器不支持，使用科大讯飞API
        this.startListeningWithXfyun()
          .then(resolve)
          .catch(reject)
        return
      }

      if (this.isListening) {
        reject(new Error('正在识别中，请稍候'))
        return
      }

      this.isListening = true
      let hasResult = false

      // 设置超时，防止无限等待
      const timeout = setTimeout(() => {
        if (!hasResult && this.isListening) {
          this.recognition.stop()
          this.isListening = false
          reject(new Error('语音识别超时，请重试'))
        }
      }, 10000) // 10秒超时

      this.recognition.onresult = (event: any) => {
        hasResult = true
        clearTimeout(timeout)
        
        // 确保正确提取识别结果
        let transcript = ''
        let confidence = 0.9
        
        if (event.results && event.results.length > 0) {
          const result = event.results[event.results.length - 1] // 获取最后一个结果
          if (result && result.length > 0) {
            transcript = result[0].transcript || ''
            confidence = result[0].confidence || 0.9
          }
        }
        
        // 清理文本（去除多余空格）
        transcript = transcript.trim()
        
        console.log('语音识别原始结果:', { transcript, confidence, event }) // 调试日志
        
        this.isListening = false
        
        if (!transcript) {
          reject(new Error('未获取到识别文本，请重试'))
          return
        }
        
        resolve({ text: transcript, confidence })
      }

      this.recognition.onerror = (event: any) => {
        hasResult = true
        clearTimeout(timeout)
        this.isListening = false
        let errorMessage = '语音识别失败'
        
        // 根据不同的错误类型提供更友好的提示
        switch (event.error) {
          case 'no-speech':
            errorMessage = '未检测到语音输入。请确保：\n1. 已授予麦克风权限\n2. 麦克风正常工作\n3. 说话声音清晰\n4. 环境噪音较小'
            break
          case 'audio-capture':
            errorMessage = '无法访问麦克风。请检查麦克风权限设置'
            break
          case 'not-allowed':
            errorMessage = '麦克风权限被拒绝。请在浏览器设置中允许麦克风访问'
            break
          case 'network':
            errorMessage = '网络错误，请检查网络连接后重试'
            break
          case 'aborted':
            errorMessage = '语音识别已取消'
            break
          case 'service-not-allowed':
            errorMessage = '语音识别服务不可用，请稍后重试'
            break
          default:
            errorMessage = `语音识别错误: ${event.error}`
        }
        
        reject(new Error(errorMessage))
      }

      this.recognition.onend = () => {
        clearTimeout(timeout)
        this.isListening = false
      }

      try {
        this.recognition.start()
      } catch (error: any) {
        clearTimeout(timeout)
        this.isListening = false
        reject(new Error(`启动语音识别失败: ${error.message || '未知错误'}`))
      }
    })
  }

  // 停止语音识别
  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop()
      this.isListening = false
    }
  }

  // 使用科大讯飞API进行语音识别
  private async startListeningWithXfyun(): Promise<SpeechResult> {
    const config = getApiConfig()
    
    if (!config.xfyunAppId || !config.xfyunApiKey || !config.xfyunApiSecret) {
      throw new Error('未配置科大讯飞API，请在设置页面配置')
    }

    // 这里需要实现科大讯飞WebSocket语音识别
    // 由于科大讯飞需要WebSocket连接和音频流处理，这里提供一个简化版本
    // 实际使用时需要根据科大讯飞官方文档实现完整的WebSocket协议
    
    throw new Error('科大讯飞API实现需要完整的WebSocket协议支持，请参考官方文档')
  }

  // 检查是否支持语音识别
  isSupported(): boolean {
    return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window
  }
}

export const speechService = new SpeechService()

