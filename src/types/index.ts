// 用户类型
export interface User {
  id: string
  email: string
  created_at: string
}

// 旅行计划类型
export interface TravelPlan {
  id: string
  user_id: string
  title: string
  destination: string
  start_date: string
  end_date: string
  budget: number
  travelers: number
  preferences: string[]
  status: 'draft' | 'planned' | 'completed'
  created_at: string
  updated_at: string
}

// 行程项类型
export interface ItineraryItem {
  id: string
  plan_id: string
  day: number
  date: string
  time: string
  type: 'attraction' | 'restaurant' | 'accommodation' | 'transport' | 'other'
  name: string
  description: string
  location: {
    lat: number
    lng: number
    address: string
  }
  cost: number
  duration: number // 分钟
  order: number
}

// 费用记录类型
export interface Expense {
  id: string
  plan_id: string
  date: string
  category: 'transport' | 'accommodation' | 'food' | 'attraction' | 'shopping' | 'other'
  description: string
  amount: number
  currency: string
  created_at: string
}

// 语音识别结果
export interface SpeechResult {
  text: string
  confidence: number
}

// AI规划请求
export interface TravelPlanningRequest {
  destination: string
  startDate: string
  endDate: string
  budget: number
  travelers: number
  preferences: string[]
  description?: string
}

// AI规划响应
export interface TravelPlanningResponse {
  itinerary: ItineraryItem[]
  budgetBreakdown: {
    category: string
    amount: number
    percentage: number
  }[]
  suggestions: string[]
}

