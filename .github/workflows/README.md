# GitHub Actions 配置说明

## 阿里云容器镜像服务配置

### 1. 创建镜像仓库

1. 登录 [阿里云容器镜像服务控制台](https://cr.console.aliyun.com/)
2. 选择或创建命名空间（Namespace）
3. 创建镜像仓库，选择"本地仓库"
4. 记录以下信息：
   - 仓库地址（Registry）：例如 `registry.cn-hangzhou.aliyuncs.com`
   - 命名空间（Namespace）：例如 `your-namespace`
   - 仓库名称（Repository）：例如 `ai-travel-planner`

### 2. 获取访问凭证

1. 在容器镜像服务控制台，点击右上角用户名
2. 选择"访问凭证"
3. 设置或重置登录密码（这是容器镜像服务的专用密码，不是阿里云账号密码）
4. 记录用户名和密码

### 3. 配置 GitHub Secrets

在 GitHub 仓库中配置以下 Secrets：

#### 必需配置

- `ALIYUN_REGISTRY_USERNAME`: 阿里云容器镜像服务用户名（通常是阿里云账号）
- `ALIYUN_REGISTRY_PASSWORD`: 阿里云容器镜像服务密码（在访问凭证中设置）
- `ALIYUN_REGISTRY`: 镜像仓库地址（例如：`registry.cn-hangzhou.aliyuncs.com`）
- `ALIYUN_NAMESPACE`: 命名空间名称

#### 可选配置（构建参数）

如果需要在构建时注入环境变量，可以配置以下 Secrets：

- `VITE_SUPABASE_URL`: Supabase URL
- `VITE_SUPABASE_ANON_KEY`: Supabase Anon Key
- `VITE_AMAP_API_KEY`: 高德地图 API Key
- `VITE_DASHSCOPE_API_KEY`: 阿里云通义千问 API Key
- `VITE_XFYUN_APP_ID`: 科大讯飞 App ID
- `VITE_XFYUN_API_KEY`: 科大讯飞 API Key
- `VITE_XFYUN_API_SECRET`: 科大讯飞 API Secret

### 4. 配置 Secrets 步骤

1. 进入 GitHub 仓库
2. 点击 `Settings` → `Secrets and variables` → `Actions`
3. 点击 `New repository secret`
4. 添加上述所有 Secrets

### 5. 触发构建

Workflow 会在以下情况自动触发：

- 推送到 `main` 或 `master` 分支
- 创建版本标签（如 `v1.0.0`）
- 创建 Pull Request（仅构建，不推送）
- 手动触发（在 Actions 页面点击 "Run workflow"）

### 6. 使用镜像

构建完成后，可以使用以下命令拉取和运行镜像：

```bash
# 登录阿里云容器镜像服务
docker login registry.cn-hangzhou.aliyuncs.com

# 拉取镜像
docker pull registry.cn-hangzhou.aliyuncs.com/your-namespace/ai-travel-planner:latest

# 运行容器
docker run -d -p 80:80 \
  registry.cn-hangzhou.aliyuncs.com/your-namespace/ai-travel-planner:latest
```

### 7. 镜像标签说明

- `latest`: 主分支的最新构建
- `main`: 主分支构建
- `v1.0.0`: 版本标签构建
- `main-abc1234`: 包含 commit SHA 的标签

### 8. 常见问题

#### Q: 如何修改镜像仓库地址？

A: 在 GitHub Secrets 中设置 `ALIYUN_REGISTRY`，例如：
- 华东1（杭州）：`registry.cn-hangzhou.aliyuncs.com`
- 华东2（上海）：`registry.cn-shanghai.aliyuncs.com`
- 华北2（北京）：`registry.cn-beijing.aliyuncs.com`
- 华南1（深圳）：`registry.cn-shenzhen.aliyuncs.com`

#### Q: 构建失败怎么办？

A: 检查：
1. Secrets 是否配置正确
2. 镜像仓库是否存在
3. 是否有推送权限
4. 查看 Actions 日志获取详细错误信息

#### Q: 如何只构建不推送？

A: 创建 Pull Request 时，workflow 会构建但不推送镜像。

