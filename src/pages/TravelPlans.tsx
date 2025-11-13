import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, List, Button, Tag, Empty, Spin, message, Popconfirm } from 'antd'
import { CalendarOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { travelPlanService } from '../services/supabaseService'
import { useAuth } from '../contexts/AuthContext'
import type { TravelPlan } from '../types'

const TravelPlans: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [plans, setPlans] = useState<TravelPlan[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadPlans()
    }
  }, [user])

  const loadPlans = async () => {
    if (!user) return

    setLoading(true)
    try {
      const data = await travelPlanService.getUserPlans(user.id)
      setPlans(data)
    } catch (error: any) {
      message.error(error.message || '加载旅行计划失败')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (planId: string) => {
    try {
      await travelPlanService.deletePlan(planId)
      message.success('删除成功')
      loadPlans()
    } catch (error: any) {
      message.error(error.message || '删除失败')
    }
  }

  const getStatusTag = (status: string) => {
    const statusMap: Record<string, { color: string; text: string }> = {
      draft: { color: 'default', text: '草稿' },
      planned: { color: 'processing', text: '已规划' },
      completed: { color: 'success', text: '已完成' },
    }
    const statusInfo = statusMap[status] || statusMap.draft
    return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '50px' }}>
        <Spin size="large" />
      </div>
    )
  }

  if (plans.length === 0) {
    return (
      <Card>
        <Empty description="还没有旅行计划，去创建一个吧！" />
      </Card>
    )
  }

  return (
    <Card title="我的旅行计划">
      <List
        itemLayout="vertical"
        dataSource={plans}
        renderItem={(plan) => (
          <List.Item
            actions={[
              <Button
                type="link"
                icon={<EyeOutlined />}
                onClick={() => navigate(`/plan/${plan.id}`)}
              >
                查看详情
              </Button>,
              <Popconfirm
                title="确定要删除这个旅行计划吗？"
                onConfirm={() => handleDelete(plan.id)}
                okText="确定"
                cancelText="取消"
              >
                <Button type="link" danger icon={<DeleteOutlined />}>
                  删除
                </Button>
              </Popconfirm>,
            ]}
          >
            <List.Item.Meta
              title={
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>{plan.title}</span>
                  {getStatusTag(plan.status)}
                </div>
              }
              description={
                <div>
                  <div>
                    <CalendarOutlined /> {dayjs(plan.start_date).format('YYYY-MM-DD')} 至 {dayjs(plan.end_date).format('YYYY-MM-DD')}
                  </div>
                  <div>目的地：{plan.destination}</div>
                  <div>预算：¥{plan.budget.toLocaleString()}</div>
                  <div>同行人数：{plan.travelers}人</div>
                  {plan.preferences.length > 0 && (
                    <div>偏好：{plan.preferences.join('、')}</div>
                  )}
                </div>
              }
            />
          </List.Item>
        )}
      />
    </Card>
  )
}

export default TravelPlans

