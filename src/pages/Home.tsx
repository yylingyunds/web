import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, Button, message, Spin } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import TravelPlanForm from '../components/TravelPlanForm'
import { travelPlanService } from '../services/supabaseService'
import { useAuth } from '../contexts/AuthContext'
import type { TravelPlanningRequest } from '../types'

const Home: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)

  const handleCreatePlan = async (request: TravelPlanningRequest) => {
    if (!user) return

    setLoading(true)
    try {
      // 创建旅行计划
      const plan = await travelPlanService.createPlan({
        user_id: user.id,
        title: `${request.destination} ${request.startDate} 旅行`,
        destination: request.destination,
        start_date: request.startDate,
        end_date: request.endDate,
        budget: request.budget,
        travelers: request.travelers,
        preferences: request.preferences,
        status: 'draft',
      })

      message.success('旅行计划创建成功，正在生成详细行程...')
      
      // 跳转到计划详情页，由详情页处理AI规划
      navigate(`/plan/${plan.id}`)
    } catch (error: any) {
      message.error(error.message || '创建旅行计划失败')
    } finally {
      setLoading(false)
      setShowForm(false)
    }
  }

  return (
    <div>
      <Card
        title="欢迎使用AI旅行规划师"
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setShowForm(true)}
          >
            创建新行程
          </Button>
        }
      >
        <div style={{ marginBottom: '24px' }}>
          <h2>功能介绍</h2>
          <ul>
            <li>🎯 智能行程规划：通过语音或文字输入，AI自动生成个性化旅行路线</li>
            <li>💰 费用预算与管理：AI进行预算分析，记录旅行开销</li>
            <li>🗺️ 地图导航：基于高德地图提供地理位置服务和导航功能</li>
            <li>☁️ 云端同步：旅行计划、偏好设置、费用记录等数据云端同步</li>
          </ul>
        </div>

        <div>
          <h3>使用步骤</h3>
          <ol>
            <li>点击"创建新行程"按钮</li>
            <li>输入旅行目的地、日期、预算、同行人数、旅行偏好等信息</li>
            <li>可以使用语音输入（点击麦克风图标）</li>
            <li>AI将自动生成详细的旅行路线和建议</li>
            <li>查看和编辑行程，记录费用</li>
          </ol>
        </div>
      </Card>

      {showForm && (
        <Card
          title="创建新行程"
          style={{ marginTop: '24px' }}
          extra={
            <Button type="text" onClick={() => setShowForm(false)}>
              取消
            </Button>
          }
        >
          <TravelPlanForm onSubmit={handleCreatePlan} onCancel={() => setShowForm(false)} />
        </Card>
      )}

      {loading && (
        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <Spin size="large" />
        </div>
      )}
    </div>
  )
}

export default Home

