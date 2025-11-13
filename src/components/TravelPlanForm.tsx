import { useState, useEffect } from 'react'
import { Form, Input, InputNumber, DatePicker, Select, Button, Space, message } from 'antd'
import { AudioOutlined, StopOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { speechService } from '../services/speechService'
import type { TravelPlanningRequest } from '../types'

const { TextArea } = Input
const { RangePicker } = DatePicker

interface TravelPlanFormProps {
  onSubmit: (request: TravelPlanningRequest) => void
  onCancel: () => void
}

const TravelPlanForm: React.FC<TravelPlanFormProps> = ({ onSubmit, onCancel }) => {
  const [form] = Form.useForm()
  const [listening, setListening] = useState(false)
  const [loading, setLoading] = useState(false)
  const [description, setDescription] = useState<string>('')

  // 初始化时同步表单值
  useEffect(() => {
    const initialValue = form.getFieldValue('description') || ''
    setDescription(initialValue)
  }, [form])

  const handleSpeechInput = async () => {
    if (!speechService.isSupported()) {
      message.warning('您的浏览器不支持语音识别功能')
      return
    }

    setListening(true)
    try {
      const result = await speechService.startListening()
      console.log('语音识别结果:', result) // 调试日志
      
      if (!result || !result.text || !result.text.trim()) {
        message.warning('未获取到识别文本，请重试')
        return
      }

      // 获取当前值（优先使用状态，其次使用表单值）
      const currentValue = description || form.getFieldValue('description') || ''
      const newValue = currentValue ? `${currentValue} ${result.text.trim()}` : result.text.trim()
      
      console.log('设置表单值:', { currentValue, newValue, resultText: result.text }) // 调试日志
      
      // 同时更新状态和表单值，确保UI立即更新
      setDescription(newValue)
      form.setFieldsValue({ description: newValue })
      
      // 强制触发表单字段更新
      form.validateFields(['description']).catch(() => {
        // 忽略验证错误，只更新值
      })
      
      message.success(`语音识别成功: ${result.text}`)
    } catch (error: any) {
      console.error('语音识别错误:', error) // 调试日志
      // 处理多行错误消息，将换行符转换为空格以便在消息中显示
      const errorMsg = error.message || '语音识别失败'
      // 如果错误消息包含换行符，使用更长的显示时间
      const duration = errorMsg.includes('\n') ? 5 : 3
      message.error({
        content: errorMsg.replace(/\n/g, ' '),
        duration: duration,
      })
    } finally {
      setListening(false)
    }
  }

  const handleStopListening = () => {
    speechService.stopListening()
    setListening(false)
  }

  const onFinish = (values: any) => {
    setLoading(true)
    try {
      const request: TravelPlanningRequest = {
        destination: values.destination,
        startDate: values.dates[0].format('YYYY-MM-DD'),
        endDate: values.dates[1].format('YYYY-MM-DD'),
        budget: values.budget,
        travelers: values.travelers,
        preferences: values.preferences || [],
        description: values.description,
      }
      onSubmit(request)
    } catch (error: any) {
      message.error(error.message || '提交失败')
    } finally {
      setLoading(false)
    }
  }

  const preferenceOptions = [
    { label: '美食', value: '美食' },
    { label: '购物', value: '购物' },
    { label: '自然风光', value: '自然风光' },
    { label: '历史文化', value: '历史文化' },
    { label: '娱乐', value: '娱乐' },
    { label: '亲子', value: '亲子' },
    { label: '浪漫', value: '浪漫' },
    { label: '动漫', value: '动漫' },
    { label: '运动', value: '运动' },
    { label: '艺术', value: '艺术' },
  ]

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={{
        travelers: 1,
        budget: 10000,
      }}
    >
      <Form.Item
        name="destination"
        label="目的地"
        rules={[{ required: true, message: '请输入目的地' }]}
      >
        <Input placeholder="例如：日本、北京、上海" />
      </Form.Item>

      <Form.Item
        name="dates"
        label="旅行日期"
        rules={[{ required: true, message: '请选择旅行日期' }]}
      >
        <RangePicker style={{ width: '100%' }} />
      </Form.Item>

      <Form.Item
        name="budget"
        label="预算（元）"
        rules={[{ required: true, message: '请输入预算' }]}
      >
        <InputNumber
          style={{ width: '100%' }}
          min={0}
          placeholder="例如：10000"
          formatter={(value) => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
          parser={(value) => value!.replace(/¥\s?|(,*)/g, '')}
        />
      </Form.Item>

      <Form.Item
        name="travelers"
        label="同行人数"
        rules={[{ required: true, message: '请输入同行人数' }]}
      >
        <InputNumber style={{ width: '100%' }} min={1} placeholder="例如：2" />
      </Form.Item>

      <Form.Item
        name="preferences"
        label="旅行偏好"
      >
        <Select
          mode="multiple"
          placeholder="选择您的旅行偏好"
          options={preferenceOptions}
        />
      </Form.Item>

      <Form.Item
        name="description"
        label="额外说明"
        extra="可以点击麦克风图标使用语音输入"
      >
        <div style={{ position: 'relative' }}>
          <TextArea
            rows={4}
            value={description}
            onChange={(e) => {
              const value = e.target.value
              setDescription(value)
              form.setFieldsValue({ description: value })
            }}
            placeholder="例如：我想去日本，5天，预算1万元，喜欢美食和动漫，带孩子"
            style={{ paddingRight: '100px' }}
          />
          <div style={{ 
            position: 'absolute', 
            top: '8px', 
            right: '8px',
            zIndex: 1
          }}>
            {listening ? (
              <Button
                type="primary"
                danger
                size="small"
                icon={<StopOutlined />}
                onClick={handleStopListening}
              >
                停止录音
              </Button>
            ) : (
              <Button
                type="primary"
                size="small"
                icon={<AudioOutlined />}
                onClick={handleSpeechInput}
              >
                语音输入
              </Button>
            )}
          </div>
        </div>
      </Form.Item>

      <Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={loading}>
            创建行程
          </Button>
          <Button onClick={onCancel}>取消</Button>
        </Space>
      </Form.Item>
    </Form>
  )
}

export default TravelPlanForm

