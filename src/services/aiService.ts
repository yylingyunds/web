import axios from 'axios'
import { getApiConfig } from '../config/api'
import type { TravelPlanningRequest, TravelPlanningResponse, ItineraryItem } from '../types'

// AI服务 - 使用阿里云通义千问API
export const aiService = {
  // 生成旅行规划
  async generateTravelPlan(request: TravelPlanningRequest): Promise<TravelPlanningResponse> {
    const config = getApiConfig()
    
    if (!config.dashscopeApiKey) {
      throw new Error('未配置阿里云通义千问API密钥，请在设置页面配置')
    }
    
    return this.generateWithDashScope(request, config.dashscopeApiKey)
  },

  // 使用阿里云通义千问生成规划
  async generateWithDashScope(request: TravelPlanningRequest, apiKey: string): Promise<TravelPlanningResponse> {
    const prompt = this.buildPrompt(request)
    const config = getApiConfig()
    
    // 获取配置的模型，默认为 qwen-turbo
    const model = config.dashscopeModel || 'qwen-turbo'
    
    // 计算天数，用于确定需要的token数量
    const days = Math.ceil(
      (new Date(request.endDate).getTime() - new Date(request.startDate).getTime()) /
        (1000 * 60 * 60 * 24)
    )
    // 根据天数动态调整max_tokens，每天大约需要500-800 tokens
    // 不同模型的最大token限制不同，需要根据模型调整
    let maxTokens = Math.max(8000, days * 600)
    if (model === 'qwen-max-longcontext') {
      maxTokens = Math.max(16000, days * 800) // 长上下文模型支持更多tokens
    }
    
    try {
      // 使用阿里云通义千问兼容OpenAI的接口
      const response = await axios.post(
        'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
        {
          model: model, // 使用配置的模型
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: maxTokens,
        },
        {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 60000, // 60秒超时
        }
      )

      const content = response.data.choices[0].message.content
      return this.parseAIResponse(content, request)
    } catch (error: any) {
      console.error('阿里云通义千问API调用失败:', error)
      
      // 处理不同类型的错误
      const errorData = error.response?.data?.error || error.response?.data
      let errorMessage = errorData?.message || error.message || 'AI规划生成失败'
      
      // 处理余额不足错误
      if (errorMessage.includes('Insufficient Balance') || errorMessage.includes('insufficient_balance') || errorMessage.includes('余额不足')) {
        throw new Error('阿里云通义千问API账户余额不足，请前往 https://dashscope.console.aliyun.com 充值后再试')
      }
      
      // 处理API密钥错误
      if (errorMessage.includes('Invalid API Key') || errorMessage.includes('unauthorized') || error.response?.status === 401) {
        throw new Error('阿里云通义千问API密钥无效，请检查API配置或前往设置页面重新配置')
      }
      
      // 处理配额错误
      if (errorMessage.includes('quota') || errorMessage.includes('配额') || error.response?.status === 429) {
        throw new Error('阿里云通义千问API配额不足，请前往 https://dashscope.console.aliyun.com 查看配额或升级服务')
      }
      
      // 处理其他错误
      throw new Error(`AI规划生成失败: ${errorMessage}。请检查API配置或联系管理员`)
    }
  },

  // 构建提示词
  buildPrompt(request: TravelPlanningRequest): string {
    const days = Math.ceil(
      (new Date(request.endDate).getTime() - new Date(request.startDate).getTime()) /
        (1000 * 60 * 60 * 24)
    )

    // 生成日期列表
    const dateList: string[] = []
    const startDate = new Date(request.startDate)
    for (let i = 0; i < days; i++) {
      const date = new Date(startDate)
      date.setDate(date.getDate() + i)
      dateList.push(date.toISOString().split('T')[0])
    }

    return `你是一个专业的旅行规划师。请为用户规划一次详细的${days}天旅行。

【重要要求】
1. 必须为每一天（第1天到第${days}天）都生成详细的行程安排
2. 每天至少包含4-6个行程项（景点、餐厅、住宿、交通等）
3. 每天的行程要合理分配时间，从早上到晚上
4. 确保生成完整的${days}天行程，不要只生成一天

目的地：${request.destination}
出发日期：${request.startDate}
结束日期：${request.endDate}
旅行天数：${days}天
日期列表：${dateList.join('、')}
预算：${request.budget}元（总预算，需要合理分配到${days}天）
同行人数：${request.travelers}人
旅行偏好：${request.preferences.join('、')}
${request.description ? `额外说明：${request.description}` : ''}

请生成详细的旅行规划，包括：
1. 每一天的详细行程安排（景点、餐厅、住宿、交通），每天至少4-6个行程项
2. 预算分配（交通、住宿、餐饮、景点门票、购物等）
3. 实用建议

请以JSON格式返回，格式如下：
{
  "itinerary": [
    {
      "day": 1,
      "date": "${dateList[0]}",
      "time": "09:00",
      "type": "attraction",
      "name": "景点名称",
      "description": "详细描述",
      "location": {
        "lat": 纬度,
        "lng": 经度,
        "address": "详细地址"
      },
      "cost": 费用,
      "duration": 120,
      "order": 1
    },
    {
      "day": 1,
      "date": "${dateList[0]}",
      "time": "12:00",
      "type": "restaurant",
      "name": "餐厅名称",
      "description": "详细描述",
      "location": {
        "lat": 纬度,
        "lng": 经度,
        "address": "详细地址"
      },
      "cost": 费用,
      "duration": 60,
      "order": 2
    },
    {
      "day": 2,
      "date": "${dateList[1] || dateList[0]}",
      "time": "09:00",
      "type": "attraction",
      "name": "景点名称",
      "description": "详细描述",
      "location": {
        "lat": 纬度,
        "lng": 经度,
        "address": "详细地址"
      },
      "cost": 费用,
      "duration": 120,
      "order": 1
    }
  ],
  "budgetBreakdown": [
    {
      "category": "交通",
      "amount": 金额,
      "percentage": 百分比
    },
    {
      "category": "住宿",
      "amount": 金额,
      "percentage": 百分比
    },
    {
      "category": "餐饮",
      "amount": 金额,
      "percentage": 百分比
    },
    {
      "category": "景点门票",
      "amount": 金额,
      "percentage": 百分比
    }
  ],
  "suggestions": ["建议1", "建议2", "建议3"]
}

【关键要求】
- 必须为每一天（1到${days}）都生成行程项，不能遗漏任何一天
- 每天至少4-6个行程项，合理分配从早到晚的时间
- 费用单位是人民币（元）
- 日期格式必须为 YYYY-MM-DD（例如：2024-01-01），不要使用时间格式
- 时间格式必须为 HH:mm（例如：09:00），不要使用日期格式
- 日期字段（date）和时间字段（time）必须严格区分，不能混淆
- 时长单位为分钟
- 确保总费用不超过预算${request.budget}元
- 每个行程项的day字段表示第几天（从1到${days}），date字段必须是对应的实际日期
- 第1天的date是"${dateList[0]}"，第2天的date是"${dateList[1] || dateList[0]}"，以此类推
- **type字段必须严格使用以下值之一，不能使用其他值：**
  * 'attraction' - 用于景点、观光、游览
  * 'restaurant' - 用于餐厅、餐饮、用餐
  * 'accommodation' - 用于住宿、酒店
  * 'transport' - 用于交通、出行
  * 'other' - 用于其他类型
- 请确保itinerary数组包含足够多的行程项，覆盖所有${days}天`
  },

  // 解析AI响应
  parseAIResponse(content: string, request: TravelPlanningRequest): TravelPlanningResponse {
    try {
      // 尝试提取JSON部分
      const jsonMatch = content.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0])
        
        // 计算开始日期
        const startDate = new Date(request.startDate)
        
        // 验证日期格式的函数
        const isValidDate = (dateStr: string): boolean => {
          // 检查是否为 YYYY-MM-DD 格式
          const dateRegex = /^\d{4}-\d{2}-\d{2}$/
          if (!dateRegex.test(dateStr)) return false
          const date = new Date(dateStr)
          return date instanceof Date && !isNaN(date.getTime())
        }
        
        // 验证时间格式的函数
        const isValidTime = (timeStr: string): boolean => {
          // 检查是否为 HH:mm 或 HH:mm:ss 格式
          const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9](:([0-5][0-9]))?$/
          return timeRegex.test(timeStr)
        }
        
        // 根据day计算日期
        const calculateDate = (day: number): string => {
          const date = new Date(startDate)
          date.setDate(date.getDate() + (day - 1))
          return date.toISOString().split('T')[0] // 返回 YYYY-MM-DD 格式
        }
        
        // 验证并规范化type字段
        const validTypes = ['attraction', 'restaurant', 'accommodation', 'transport', 'other'] as const
        const normalizeType = (type: any): typeof validTypes[number] => {
          if (!type || typeof type !== 'string') {
            return 'other'
          }
          
          const normalized = type.toLowerCase().trim()
          
          // 直接匹配
          if (validTypes.includes(normalized as any)) {
            return normalized as typeof validTypes[number]
          }
          
          // 常见映射
          const typeMap: Record<string, typeof validTypes[number]> = {
            '景点': 'attraction',
            'attractions': 'attraction',
            'sightseeing': 'attraction',
            'tourist': 'attraction',
            '餐厅': 'restaurant',
            'restaurants': 'restaurant',
            'dining': 'restaurant',
            'food': 'restaurant',
            'meal': 'restaurant',
            '住宿': 'accommodation',
            'hotel': 'accommodation',
            'hotels': 'accommodation',
            'lodging': 'accommodation',
            'stay': 'accommodation',
            '交通': 'transport',
            'transportation': 'transport',
            'travel': 'transport',
            '其他': 'other',
            'others': 'other',
            'misc': 'other',
            'miscellaneous': 'other',
          }
          
          if (typeMap[normalized]) {
            return typeMap[normalized]
          }
          
          // 模糊匹配
          if (normalized.includes('attraction') || normalized.includes('景点') || normalized.includes('sight')) {
            return 'attraction'
          }
          if (normalized.includes('restaurant') || normalized.includes('餐厅') || normalized.includes('food') || normalized.includes('dining')) {
            return 'restaurant'
          }
          if (normalized.includes('hotel') || normalized.includes('住宿') || normalized.includes('accommodation') || normalized.includes('stay')) {
            return 'accommodation'
          }
          if (normalized.includes('transport') || normalized.includes('交通') || normalized.includes('travel') || normalized.includes('bus') || normalized.includes('train')) {
            return 'transport'
          }
          
          // 默认返回 'other'
          console.warn(`未知的type值: ${type}，使用默认值 'other'`)
          return 'other'
        }
        
        // 计算天数
        const days = Math.ceil(
          (new Date(request.endDate).getTime() - new Date(request.startDate).getTime()) /
            (1000 * 60 * 60 * 24)
        )
        
        // 转换行程项
        const itinerary: ItineraryItem[] = parsed.itinerary.map((item: any, index: number) => {
          const day = item.day || (index + 1)
          
          // 验证并转换时间（先处理时间，因为date字段可能是时间格式）
          let time: string
          if (item.time && isValidTime(item.time)) {
            // 如果time字段格式正确，使用它（只取 HH:mm 部分）
            time = item.time.split(':').slice(0, 2).join(':')
          } else if (item.date && isValidTime(item.date)) {
            // 如果date字段实际上是时间格式，使用它作为time
            time = item.date.split(':').slice(0, 2).join(':')
            console.warn(`行程项 ${index} 的date字段是时间格式 (${item.date})，已转换为time字段`)
          } else {
            // 如果时间格式不正确，使用默认时间
            time = '09:00'
            if (item.time) {
              console.warn(`行程项 ${index} 的时间格式不正确 (${item.time})，使用默认时间: ${time}`)
            }
          }
          
          // 验证并转换日期
          let date: string
          if (item.date && isValidDate(item.date)) {
            // 如果日期格式正确，使用它
            date = item.date
          } else if (item.date && isValidTime(item.date)) {
            // 如果date字段是时间格式，已经转换为time，现在根据day计算date
            date = calculateDate(day)
            console.warn(`行程项 ${index} 的date字段是时间格式，已根据day=${day}计算日期: ${date}`)
          } else if (day) {
            // 如果日期格式不正确，根据day计算日期
            date = calculateDate(day)
            if (item.date) {
              console.warn(`行程项 ${index} 的日期格式不正确 (${item.date})，已根据day=${day}计算为: ${date}`)
            }
          } else {
            // 如果都没有，使用开始日期
            date = request.startDate
            console.warn(`行程项 ${index} 缺少日期信息，使用开始日期: ${date}`)
          }
          
          // 验证并规范化type字段
          const validatedType = normalizeType(item.type)
          
          return {
            id: `temp-${index}`,
            plan_id: '',
            day: day,
            date: date,
            time: time,
            type: validatedType,
            name: item.name || `行程项 ${index + 1}`,
            description: item.description || '',
            location: item.location || { lat: 0, lng: 0, address: '' },
            cost: item.cost || 0,
            duration: item.duration || 60,
            order: item.order || index,
          }
        })

        // 验证行程是否覆盖所有天数
        const daysInItinerary = new Set(itinerary.map(item => item.day))
        const missingDays: number[] = []
        for (let i = 1; i <= days; i++) {
          if (!daysInItinerary.has(i)) {
            missingDays.push(i)
          }
        }

        if (missingDays.length > 0) {
          console.warn(`警告：行程缺少以下天数的安排: ${missingDays.join(', ')}。总共需要${days}天，但只生成了${daysInItinerary.size}天的行程。`)
          // 可以在这里添加补充逻辑，或者让用户知道需要重新生成
        }

        if (itinerary.length === 0) {
          throw new Error('AI未生成任何行程项，请重试')
        }

        if (daysInItinerary.size < days) {
          console.warn(`警告：行程不完整。需要${days}天的行程，但只生成了${daysInItinerary.size}天的行程。`)
        }

        return {
          itinerary,
          budgetBreakdown: parsed.budgetBreakdown || [],
          suggestions: parsed.suggestions || [],
        }
      }
      
      throw new Error('无法解析AI响应')
    } catch (error) {
      console.error('解析AI响应失败:', error)
      // 返回默认响应
      return {
        itinerary: [],
        budgetBreakdown: [],
        suggestions: ['AI响应解析失败，请稍后重试'],
      }
    }
  },

  // 分析费用预算
  async analyzeBudget(expenses: any[]): Promise<{ category: string; amount: number; percentage: number }[]> {
    const total = expenses.reduce((sum, exp) => sum + exp.amount, 0)
    const categoryMap = new Map<string, number>()

    expenses.forEach(exp => {
      const current = categoryMap.get(exp.category) || 0
      categoryMap.set(exp.category, current + exp.amount)
    })

    return Array.from(categoryMap.entries()).map(([category, amount]) => ({
      category,
      amount,
      percentage: total > 0 ? (amount / total) * 100 : 0,
    }))
  },
}

