# AI旅行规划师 (AI Travel Planner)

一个基于Web的智能旅行规划应用，通过AI了解用户需求，自动生成详细的旅行路线和建议，并提供实时旅行辅助。

## 功能特性

### 核心功能

1. **智能行程规划**
   - 用户可以通过语音或文字输入旅行目的地、日期、预算、同行人数、旅行偏好
   - AI自动生成个性化的旅行路线，包括交通、住宿、景点、餐厅等详细信息
   - 支持实时地图展示和导航

2. **费用预算与管理**
   - AI进行预算分析
   - 记录旅行开销（支持语音输入）
   - 实时跟踪预算使用情况

3. **用户管理与数据存储**
   - 注册登录系统
   - 用户可以保存和管理多份旅行计划
   - 云端行程同步，方便多设备查看和修改

## 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite
- **UI组件库**: Ant Design
- **路由**: React Router
- **状态管理**: Zustand
- **数据库/认证**: Supabase (PostgreSQL + Auth)
- **地图服务**: 高德地图API
- **语音识别**: 科大讯飞API / Web Speech API
- **AI模型**: 阿里云通义千问API
- **容器化**: Docker + Nginx

## 项目结构

```
ai-travel-planner/
├── src/
│   ├── components/          # 组件
│   │   ├── Layout.tsx       # 布局组件
│   │   ├── ProtectedRoute.tsx
│   │   ├── TravelPlanForm.tsx
│   │   ├── MapComponent.tsx
│   │   └── ExpenseList.tsx
│   ├── pages/               # 页面
│   │   ├── Home.tsx
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── TravelPlans.tsx
│   │   ├── TravelPlan.tsx
│   │   └── Settings.tsx
│   ├── services/            # 服务
│   │   ├── supabaseService.ts
│   │   ├── aiService.ts
│   │   ├── mapService.ts
│   │   └── speechService.ts
│   ├── contexts/            # 上下文
│   │   └── AuthContext.tsx
│   ├── config/              # 配置
│   │   ├── supabase.ts
│   │   └── api.ts
│   ├── types/               # 类型定义
│   │   └── index.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── supabase/                # 数据库脚本
│   └── schema.sql
├── .github/                 # GitHub Actions
│   └── workflows/
│       └── docker-build.yml
├── Dockerfile
├── nginx.conf
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 快速开始

### 前置要求

- Node.js 18+
- npm 或 yarn
- Docker (可选)
- Supabase账户
- 高德地图API Key
- 阿里云通义千问API Key
- 科大讯飞API Key (可选)


### 使用Docker运行

1. **构建Docker镜像**

使用构建参数传入环境变量：
```bash
docker build -t ai-travel-planner \
  --build-arg VITE_SUPABASE_URL=your_supabase_url \
  --build-arg VITE_SUPABASE_ANON_KEY=your_supabase_anon_key \
  --build-arg VITE_AMAP_API_KEY=your_amap_api_key \
  --build-arg VITE_DASHSCOPE_API_KEY=your_dashscope_api_key \
  .
```

或者使用环境变量文件：
```bash
docker build -t ai-travel-planner \
  --build-arg $(cat .env | grep VITE | xargs) \
  .
```

2. **运行容器**
```bash
docker run -d -p 80:80 ai-travel-planner
```

**注意**: 环境变量在构建时已打包到镜像中。如果需要在运行时更改配置，请使用应用设置页面。

或使用docker-compose：
```bash
# 确保.env文件存在
docker-compose up -d
```

## API配置

### 方式一：环境变量

在 `.env` 文件中配置API密钥（见快速开始）。

### 方式二：设置页面

1. 登录应用
2. 进入"设置"页面
3. 在相应的标签页中配置API密钥
4. 点击"保存配置"

**注意**: 设置页面中的配置会覆盖环境变量配置。

## API Key获取

### 阿里云通义千问API

1. 访问 [阿里云百炼控制台](https://dashscope.console.aliyun.com)
2. 注册并登录阿里云账号
3. 开通百炼服务
4. 在控制台创建API Key
5. 选择合适的模型（qwen-turbo、qwen-plus、qwen-max等）

### 高德地图

1. 访问 [高德开放平台](https://lbs.amap.com)
2. 注册并登录
3. 创建应用，获取API Key
4. 在Web服务中启用JavaScript API

### 科大讯飞（可选）

1. 访问 [科大讯飞开放平台](https://www.xfyun.cn)
2. 注册并登录
3. 创建应用，获取App ID、API Key和Secret

**注意**: 如果不配置科大讯飞API，应用将使用浏览器原生的Web Speech API（需要HTTPS或localhost）。

## Docker镜像

### 从阿里云镜像仓库拉取

```bash
docker pull crpi-tlr2tsqfzzcdcrcg.cn-hangzhou.personal.cr.aliyuncs.com/aitravel4564/repo:latest

```

### 运行镜像

```bash
docker run -d -p 80:80 crpi-tlr2tsqfzzcdcrcg.cn-hangzhou.personal.cr.aliyuncs.com/aitravel4564/repo:latest
```

## 开发指南

### 代码结构

- `src/components/`: 可复用的UI组件
- `src/pages/`: 页面组件
- `src/services/`: 业务逻辑服务
- `src/config/`: 配置文件
- `src/types/`: TypeScript类型定义

### 构建生产版本

```bash
npm run build
```

构建产物在 `dist/` 目录。

### 代码检查

```bash
npm run lint
```

## 注意事项

1. **API Key安全**: 不要将API Key提交到GitHub等公开代码库。使用环境变量或设置页面配置。

2. **Supabase RLS**: 项目已启用Row Level Security (RLS)，确保用户只能访问自己的数据。

3. **高德地图API**: 需要在 `index.html` 中更新script标签的key参数。

4. **语音识别**: 如果不配置科大讯飞API，应用将使用浏览器原生的Web Speech API，需要HTTPS或localhost环境。

5. **AI API**: 使用阿里云通义千问API进行行程规划和预算分析。

## 问题反馈

如有问题或建议，请在GitHub Issues中提交。

## 许可证

MIT License

## 作者

AI Travel Planner Team

---

**注意**: 本项目仅供学习和研究使用。在生产环境中使用前，请确保所有API密钥和配置都已正确设置，并遵守相关服务的使用条款。

