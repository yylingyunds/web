import { useState } from 'react'
import { List, Button, Modal, Form, InputNumber, Select, DatePicker, Input, message, Popconfirm, Empty, Tag } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { expenseService } from '../services/supabaseService'
import type { Expense } from '../types'

const { TextArea } = Input

interface ExpenseListProps {
  planId: string
  expenses: Expense[]
  onUpdate: () => void
}

const ExpenseList: React.FC<ExpenseListProps> = ({ planId, expenses, onUpdate }) => {
  const [form] = Form.useForm()
  const [modalVisible, setModalVisible] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [loading, setLoading] = useState(false)

  const handleAdd = () => {
    setEditingExpense(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (expense: Expense) => {
    setEditingExpense(expense)
    form.setFieldsValue({
      ...expense,
      date: dayjs(expense.date),
    })
    setModalVisible(true)
  }

  const handleDelete = async (expenseId: string) => {
    try {
      await expenseService.deleteExpense(expenseId)
      message.success('删除成功')
      onUpdate()
    } catch (error: any) {
      message.error(error.message || '删除失败')
    }
  }

  const handleSubmit = async (values: any) => {
    setLoading(true)
    try {
      const expenseData = {
        plan_id: planId,
        date: values.date.format('YYYY-MM-DD'),
        category: values.category,
        description: values.description,
        amount: values.amount,
        currency: values.currency || 'CNY',
      }

      if (editingExpense) {
        await expenseService.updateExpense(editingExpense.id, expenseData)
        message.success('更新成功')
      } else {
        await expenseService.createExpense(expenseData)
        message.success('添加成功')
      }

      setModalVisible(false)
      onUpdate()
    } catch (error: any) {
      message.error(error.message || '操作失败')
    } finally {
      setLoading(false)
    }
  }

  const categoryMap: Record<string, { color: string; text: string }> = {
    transport: { color: 'blue', text: '交通' },
    accommodation: { color: 'green', text: '住宿' },
    food: { color: 'orange', text: '餐饮' },
    attraction: { color: 'purple', text: '景点' },
    shopping: { color: 'red', text: '购物' },
    other: { color: 'default', text: '其他' },
  }

  const totalAmount = expenses.reduce((sum, exp) => sum + exp.amount, 0)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <strong>总费用：¥{totalAmount.toLocaleString()}</strong>
        </div>
        <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
          添加费用
        </Button>
      </div>

      {expenses.length === 0 ? (
        <Empty description="还没有费用记录" />
      ) : (
        <List
          dataSource={expenses}
          renderItem={(expense) => {
            const categoryInfo = categoryMap[expense.category] || categoryMap.other
            return (
              <List.Item
                actions={[
                  <Button
                    type="link"
                    icon={<EditOutlined />}
                    onClick={() => handleEdit(expense)}
                  >
                    编辑
                  </Button>,
                  <Popconfirm
                    title="确定要删除这条费用记录吗？"
                    onConfirm={() => handleDelete(expense.id)}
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
                      <Tag color={categoryInfo.color}>{categoryInfo.text}</Tag>
                      <span>{expense.description}</span>
                    </div>
                  }
                  description={
                    <div>
                      <div>日期：{dayjs(expense.date).format('YYYY-MM-DD')}</div>
                      <div style={{ marginTop: '4px' }}>
                        <strong>金额：¥{expense.amount.toLocaleString()}</strong>
                      </div>
                    </div>
                  }
                />
              </List.Item>
            )
          }}
        />
      )}

      <Modal
        title={editingExpense ? '编辑费用' : '添加费用'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            category: 'other',
            currency: 'CNY',
            amount: 0,
          }}
        >
          <Form.Item
            name="date"
            label="日期"
            rules={[{ required: true, message: '请选择日期' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            name="category"
            label="类别"
            rules={[{ required: true, message: '请选择类别' }]}
          >
            <Select>
              <Select.Option value="transport">交通</Select.Option>
              <Select.Option value="accommodation">住宿</Select.Option>
              <Select.Option value="food">餐饮</Select.Option>
              <Select.Option value="attraction">景点</Select.Option>
              <Select.Option value="shopping">购物</Select.Option>
              <Select.Option value="other">其他</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="description"
            label="描述"
            rules={[{ required: true, message: '请输入描述' }]}
          >
            <TextArea rows={3} placeholder="例如：机票、酒店、餐厅等" />
          </Form.Item>

          <Form.Item
            name="amount"
            label="金额（元）"
            rules={[{ required: true, message: '请输入金额' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              placeholder="例如：1000"
              formatter={(value) => `¥ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => value!.replace(/¥\s?|(,*)/g, '')}
            />
          </Form.Item>

          <Form.Item
            name="currency"
            label="货币"
          >
            <Select>
              <Select.Option value="CNY">人民币 (CNY)</Select.Option>
              <Select.Option value="USD">美元 (USD)</Select.Option>
              <Select.Option value="EUR">欧元 (EUR)</Select.Option>
              <Select.Option value="JPY">日元 (JPY)</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              {editingExpense ? '更新' : '添加'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}

export default ExpenseList

