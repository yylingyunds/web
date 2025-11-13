import { supabase } from '../config/supabase'
import type { TravelPlan, ItineraryItem, Expense } from '../types'

// 旅行计划服务
export const travelPlanService = {
  // 获取用户的所有旅行计划
  async getUserPlans(userId: string): Promise<TravelPlan[]> {
    const { data, error } = await supabase
      .from('travel_plans')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  },

  // 获取单个旅行计划
  async getPlan(planId: string): Promise<TravelPlan | null> {
    const { data, error } = await supabase
      .from('travel_plans')
      .select('*')
      .eq('id', planId)
      .single()

    if (error) throw error
    return data
  },

  // 创建旅行计划
  async createPlan(plan: Omit<TravelPlan, 'id' | 'created_at' | 'updated_at'>): Promise<TravelPlan> {
    const { data, error } = await supabase
      .from('travel_plans')
      .insert(plan)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // 更新旅行计划
  async updatePlan(planId: string, updates: Partial<TravelPlan>): Promise<TravelPlan> {
    const { data, error } = await supabase
      .from('travel_plans')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', planId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // 删除旅行计划
  async deletePlan(planId: string): Promise<void> {
    const { error } = await supabase
      .from('travel_plans')
      .delete()
      .eq('id', planId)

    if (error) throw error
  },
}

// 行程项服务
export const itineraryService = {
  // 获取计划的所有行程项
  async getPlanItineraries(planId: string): Promise<ItineraryItem[]> {
    const { data, error } = await supabase
      .from('itinerary_items')
      .select('*')
      .eq('plan_id', planId)
      .order('day', { ascending: true })
      .order('order', { ascending: true })

    if (error) throw error
    return data || []
  },

  // 创建行程项
  async createItineraryItem(item: Omit<ItineraryItem, 'id'>): Promise<ItineraryItem> {
    const { data, error } = await supabase
      .from('itinerary_items')
      .insert(item)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // 批量创建行程项
  async createItineraryItems(items: Omit<ItineraryItem, 'id'>[]): Promise<ItineraryItem[]> {
    const { data, error } = await supabase
      .from('itinerary_items')
      .insert(items)
      .select()

    if (error) throw error
    return data || []
  },

  // 更新行程项
  async updateItineraryItem(itemId: string, updates: Partial<ItineraryItem>): Promise<ItineraryItem> {
    const { data, error } = await supabase
      .from('itinerary_items')
      .update(updates)
      .eq('id', itemId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // 删除行程项
  async deleteItineraryItem(itemId: string): Promise<void> {
    const { error } = await supabase
      .from('itinerary_items')
      .delete()
      .eq('id', itemId)

    if (error) throw error
  },
}

// 费用服务
export const expenseService = {
  // 获取计划的所有费用
  async getPlanExpenses(planId: string): Promise<Expense[]> {
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('plan_id', planId)
      .order('date', { ascending: false })

    if (error) throw error
    return data || []
  },

  // 创建费用记录
  async createExpense(expense: Omit<Expense, 'id' | 'created_at'>): Promise<Expense> {
    const { data, error } = await supabase
      .from('expenses')
      .insert(expense)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // 更新费用记录
  async updateExpense(expenseId: string, updates: Partial<Expense>): Promise<Expense> {
    const { data, error } = await supabase
      .from('expenses')
      .update(updates)
      .eq('id', expenseId)
      .select()
      .single()

    if (error) throw error
    return data
  },

  // 删除费用记录
  async deleteExpense(expenseId: string): Promise<void> {
    const { error } = await supabase
      .from('expenses')
      .delete()
      .eq('id', expenseId)

    if (error) throw error
  },
}

