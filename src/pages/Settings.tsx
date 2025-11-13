import { useState, useEffect } from 'react'
import { Card, Form, Input, Button, message, Tabs, Alert, Divider, Select } from 'antd'
import { SaveOutlined } from '@ant-design/icons'
import { getApiConfig, saveApiConfig } from '../config/api'

const Settings: React.FC = () => {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const config = getApiConfig()
    form.setFieldsValue(config)
  }, [form])

  const handleSave = async (values: any) => {
    setLoading(true)
    try {
      saveApiConfig(values)
      message.success('配置保存成功')
    } catch (error: any) {
      message.error(error.message || '保存失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card title="设置">
      <Alert
        message="API Key配置说明"
        description="请在此配置所需的API Key。这些配置将保存在本地浏览器中，不会上传到服务器。"
        type="info"
        showIcon
        style={{ marginBottom: '24px' }}
      />

      <Form form={form} layout="vertical" onFinish={handleSave}>
        <Tabs
          defaultActiveKey="ai"
          items={[
            {
              key: 'ai',
              label: 'AI API',
              children: (
                <>
                  <Alert
                    message="阿里云通义千问API配置"
                    description="配置用于行程规划和费用预算分析的阿里云通义千问API。如果遇到'余额不足'或'配额不足'错误，请前往 https://dashscope.console.aliyun.com 充值或升级服务。"
                    type="info"
                    showIcon
                    style={{ marginBottom: '16px' }}
                  />

                  <Form.Item
                    name="dashscopeApiKey"
                    label="阿里云通义千问API Key"
                    rules={[{ required: true, message: '请输入阿里云通义千问API Key' }]}
                    extra="阿里云通义千问API Key，可在阿里云百炼控制台申请"
                  >
                    <Input.Password placeholder="请输入阿里云通义千问API Key" />
                  </Form.Item>

                  <Form.Item
                    name="dashscopeModel"
                    label="AI模型选择"
                    extra="选择不同的模型会影响生成质量和响应速度，详见配置指南"
                    initialValue="qwen-turbo"
                  >
                    <Select placeholder="请选择AI模型">
                      <Select.Option value="qwen-turbo">
                        qwen-turbo - 快速响应，适合大多数场景（推荐）
                      </Select.Option>
                      <Select.Option value="qwen-plus">
                        qwen-plus - 更强的能力，适合复杂任务
                      </Select.Option>
                      <Select.Option value="qwen-max">
                        qwen-max - 最强能力，适合高要求场景
                      </Select.Option>
                      <Select.Option value="qwen-max-longcontext">
                        qwen-max-longcontext - 支持长上下文，适合超长行程
                      </Select.Option>
                    </Select>
                  </Form.Item>

                  <Alert
                    message="模型选择说明"
                    description={
                      <div>
                        <div><strong>qwen-turbo：</strong>响应最快，成本最低，适合快速生成行程（推荐）</div>
                        <div style={{ marginTop: '4px' }}><strong>qwen-plus：</strong>能力较强，成本适中，适合复杂任务</div>
                        <div style={{ marginTop: '4px' }}><strong>qwen-max：</strong>能力最强，成本较高，适合高质量要求</div>
                        <div style={{ marginTop: '4px' }}><strong>qwen-max-longcontext：</strong>支持超长上下文，适合30天以上超长行程</div>
                        <div style={{ marginTop: '8px', color: '#666' }}>
                          详细说明请查看 <a href="https://help.aliyun.com/zh/dashscope/developer-reference/model-introduction" target="_blank" rel="noopener noreferrer">模型介绍文档</a>
                        </div>
                      </div>
                    }
                    type="info"
                    showIcon
                    style={{ marginTop: '16px' }}
                  />

                  <Alert
                    message="获取API Key"
                    description={
                      <div>
                        <div>访问 <a href="https://dashscope.console.aliyun.com" target="_blank" rel="noopener noreferrer">阿里云百炼控制台</a> 注册并开通服务，获取API Key。</div>
                        <div style={{ marginTop: '8px', color: '#ff4d4f' }}>
                          <strong>重要提示：</strong>如果遇到"余额不足"或"配额不足"错误，请前往平台充值或升级服务后再使用。
                        </div>
                      </div>
                    }
                    type="info"
                    showIcon
                    style={{ marginTop: '16px' }}
                  />
                </>
              ),
            },
            {
              key: 'map',
              label: '地图 API',
              children: (
                <>
                  <Alert
                    message="高德地图API配置"
                    description="配置高德地图API Key，用于地图展示和地理位置服务。"
                    type="info"
                    showIcon
                    style={{ marginBottom: '16px' }}
                  />

                  <Form.Item
                    name="amapApiKey"
                    label="高德地图 API Key"
                    rules={[{ required: true, message: '请输入高德地图API Key' }]}
                    extra="高德地图API Key，可在高德开放平台申请"
                  >
                    <Input.Password placeholder="请输入高德地图API Key" />
                  </Form.Item>

                  <Alert
                    message="注意"
                    description="请确保在index.html中更新高德地图API的script标签中的key参数。"
                    type="warning"
                    showIcon
                    style={{ marginTop: '16px' }}
                  />
                </>
              ),
            },
            {
              key: 'speech',
              label: '语音识别 API',
              children: (
                <>
                  <Alert
                    message="科大讯飞语音识别API配置"
                    description="配置科大讯飞语音识别API，用于语音输入功能。如果不配置，将使用浏览器原生语音识别。"
                    type="info"
                    showIcon
                    style={{ marginBottom: '16px' }}
                  />

                  <Form.Item
                    name="xfyunAppId"
                    label="App ID"
                    extra="科大讯飞应用的App ID"
                  >
                    <Input placeholder="请输入App ID" />
                  </Form.Item>

                  <Form.Item
                    name="xfyunApiKey"
                    label="API Key"
                    extra="科大讯飞应用的API Key"
                  >
                    <Input.Password placeholder="请输入API Key" />
                  </Form.Item>

                  <Form.Item
                    name="xfyunApiSecret"
                    label="API Secret"
                    extra="科大讯飞应用的API Secret"
                  >
                    <Input.Password placeholder="请输入API Secret" />
                  </Form.Item>
                </>
              ),
            },
          ]}
        />

        <Form.Item style={{ marginTop: '24px' }}>
          <Button type="primary" htmlType="submit" icon={<SaveOutlined />} loading={loading}>
            保存配置
          </Button>
        </Form.Item>
      </Form>

      <Divider>使用说明</Divider>
      <div>
        <h3>1. 阿里云通义千问API</h3>
        <p>访问 <a href="https://dashscope.console.aliyun.com" target="_blank" rel="noopener noreferrer">阿里云百炼控制台</a> 注册并开通服务，获取API Key。</p>
        <p>支持模型：qwen-turbo（默认）、qwen-plus、qwen-max等。</p>
        <p>如果遇到余额不足或配额不足，请前往控制台充值或升级服务。</p>

        <h3>2. 高德地图</h3>
        <p>访问 <a href="https://lbs.amap.com" target="_blank" rel="noopener noreferrer">高德开放平台</a> 注册并创建应用，获取API Key。</p>
        <p>请确保在index.html中更新script标签中的key参数：</p>
        <pre>{`<script src="https://webapi.amap.com/maps?v=2.0&key=YOUR_AMAP_KEY"></script>`}</pre>

        <h3>3. 科大讯飞</h3>
        <p>访问 <a href="https://www.xfyun.cn" target="_blank" rel="noopener noreferrer">科大讯飞开放平台</a> 注册并创建应用，获取App ID、API Key和Secret。</p>
        <p>如果不配置科大讯飞API，将使用浏览器原生的Web Speech API（需要HTTPS或localhost）。</p>
      </div>
    </Card>
  )
}

export default Settings

