import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Spin, message, Tabs, Button, Tag, Empty, Timeline, Statistic, Row, Col } from 'antd'
import { ArrowLeftOutlined, ReloadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { travelPlanService, itineraryService, expenseService } from '../services/supabaseService'
import { aiService } from '../services/aiService'
import MapComponent from '../components/MapComponent'
import ExpenseList from '../components/ExpenseList'
import type { TravelPlan, ItineraryItem, Expense } from '../types'

const TravelPlan: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [plan, setPlan] = useState<TravelPlan | null>(null)
  const [itineraries, setItineraries] = useState<ItineraryItem[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)

  useEffect(() => {
    if (id) {
      loadPlan()
    }
  }, [id])

  const loadPlan = async () => {
    if (!id) return

    setLoading(true)
    try {
      const [planData, itineraryData, expenseData] = await Promise.all([
        travelPlanService.getPlan(id),
        itineraryService.getPlanItineraries(id),
        expenseService.getPlanExpenses(id),
      ])

      setPlan(planData)
      setItineraries(itineraryData)
      setExpenses(expenseData)

      // 如果计划是草稿状态且没有行程，自动生成
      if (planData?.status === 'draft' && itineraryData.length === 0) {
        generateItinerary(planData)
      }
    } catch (error: any) {
      message.error(error.message || '加载旅行计划失败')
    } finally {
      setLoading(false)
    }
  }

  const generateItinerary = async (planData: TravelPlan) => {
    setGenerating(true)
    try {
      // 计算天数
      const days = Math.ceil(
        (new Date(planData.end_date).getTime() - new Date(planData.start_date).getTime()) /
          (1000 * 60 * 60 * 24)
      )

      message.loading({ content: `正在生成${days}天的旅行行程，请稍候...`, key: 'generating', duration: 0 })

      const request = {
        destination: planData.destination,
        startDate: planData.start_date,
        endDate: planData.end_date,
        budget: planData.budget,
        travelers: planData.travelers,
        preferences: planData.preferences,
      }

      const response = await aiService.generateTravelPlan(request)

      // 验证生成的行程天数
      const daysInItinerary = new Set(response.itinerary.map(item => item.day))
      if (daysInItinerary.size < days) {
        message.warning({
          content: `生成的行程不完整：需要${days}天，但只生成了${daysInItinerary.size}天的行程。可以点击"重新生成"按钮重试。`,
          key: 'generating',
          duration: 8,
        })
      }

      // 保存行程项（排除临时id和plan_id字段，让数据库自动生成UUID）
      const items = response.itinerary.map(item => {
        const { id, plan_id, ...itemData } = item
        return {
          ...itemData,
          plan_id: planData.id, // 使用正确的plan_id UUID
        }
      })

      await itineraryService.createItineraryItems(items)

      // 更新计划状态
      await travelPlanService.updatePlan(planData.id, { status: 'planned' })

      message.success({ 
        content: `行程生成成功！共生成${response.itinerary.length}个行程项，覆盖${daysInItinerary.size}天。`, 
        key: 'generating',
        duration: 4,
      })
      loadPlan()
    } catch (error: any) {
      message.error({ 
        content: error.message || '生成行程失败，请重试', 
        key: 'generating',
        duration: 5,
      })
    } finally {
      setGenerating(false)
    }
  }

  const handleRegenerate = () => {
    if (plan) {
      generateItinerary(plan)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '50px' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!plan) {
    return (
      <Card>
        <Empty description="旅行计划不存在" />
      </Card>
    )
  }

  // 按天分组行程
  const itinerariesByDay = itineraries.reduce((acc, item) => {
    if (!acc[item.day]) {
      acc[item.day] = []
    }
    acc[item.day].push(item)
    return acc
  }, {} as Record<number, ItineraryItem[]>)

  // 计算总费用
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0)
  const remainingBudget = plan.budget - totalExpenses

  return (
    <div>
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/plans')}>
              返回
            </Button>
            <span>{plan.title}</span>
            <Tag color={plan.status === 'planned' ? 'processing' : 'default'}>
              {plan.status === 'planned' ? '已规划' : '草稿'}
            </Tag>
          </div>
        }
        extra={
          plan.status === 'draft' && (
            <Button
              type="primary"
              icon={<ReloadOutlined />}
              loading={generating}
              onClick={handleRegenerate}
            >
              生成行程
            </Button>
          )
        }
      >
        <Row gutter={16} style={{ marginBottom: '24px' }}>
          <Col span={6}>
            <Statistic title="目的地" value={plan.destination} />
          </Col>
          <Col span={6}>
            <Statistic
              title="预算"
              value={plan.budget}
              prefix="¥"
              valueStyle={{ color: '#3f8600' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="已花费"
              value={totalExpenses}
              prefix="¥"
              valueStyle={{ color: totalExpenses > plan.budget ? '#cf1322' : '#3f8600' }}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="剩余预算"
              value={remainingBudget}
              prefix="¥"
              valueStyle={{ color: remainingBudget < 0 ? '#cf1322' : '#3f8600' }}
            />
          </Col>
        </Row>

        <div style={{ marginBottom: '16px' }}>
          <strong>旅行日期：</strong>
          {dayjs(plan.start_date).format('YYYY-MM-DD')} 至 {dayjs(plan.end_date).format('YYYY-MM-DD')}
        </div>
        <div style={{ marginBottom: '16px' }}>
          <strong>同行人数：</strong>
          {plan.travelers}人
        </div>
        {plan.preferences.length > 0 && (
          <div style={{ marginBottom: '16px' }}>
            <strong>旅行偏好：</strong>
            {plan.preferences.map(pref => (
              <Tag key={pref}>{pref}</Tag>
            ))}
          </div>
        )}
      </Card>

      <Tabs
        defaultActiveKey="itinerary"
        style={{ marginTop: '24px' }}
        items={[
          {
            key: 'itinerary',
            label: '行程安排',
            children: (
              itineraries.length === 0 ? (
                <Card>
                  <Empty description="还没有行程安排，点击生成行程按钮创建" />
                </Card>
              ) : (
                <div>
                  {Object.entries(itinerariesByDay).map(([day, items]) => (
                    <Card
                      key={day}
                      title={`第${day}天 - ${dayjs(items[0].date).format('YYYY-MM-DD')}`}
                      style={{ marginBottom: '16px' }}
                    >
                      <Timeline>
                        {items.map(item => (
                          <Timeline.Item key={item.id}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <div>
                                <div style={{ fontWeight: 'bold' }}>
                                  {item.time} - {item.name}
                                </div>
                                <div style={{ color: '#666', marginTop: '4px' }}>
                                  {item.description}
                                </div>
                                <div style={{ color: '#999', marginTop: '4px' }}>
                                  {item.location.address}
                                </div>
                              </div>
                              <div>
                                <Tag color="blue">{item.type}</Tag>
                                <div style={{ marginTop: '4px' }}>¥{item.cost}</div>
                                <div style={{ color: '#999' }}>{item.duration}分钟</div>
                              </div>
                            </div>
                          </Timeline.Item>
                        ))}
                      </Timeline>
                    </Card>
                  ))}
                </div>
              )
            ),
          },
          {
            key: 'map',
            label: '地图',
            children: (
              <Card>
                <MapComponent itineraries={itineraries} />
              </Card>
            ),
          },
          {
            key: 'expenses',
            label: '费用记录',
            children: (
              <ExpenseList planId={plan.id} expenses={expenses} onUpdate={loadPlan} />
            ),
          },
        ]}
      />
    </div>
  )
}

export default TravelPlan

