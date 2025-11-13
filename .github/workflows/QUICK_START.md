# GitHub Actions + 阿里云容器镜像服务快速配置

## 5分钟快速配置

### 步骤1：创建阿里云镜像仓库（2分钟）

1. 访问 [阿里云容器镜像服务](https://cr.console.aliyun.com/)
2. 创建命名空间（如果还没有）：
   - 点击左侧"命名空间"
   - 点击"创建命名空间"
   - 输入名称（例如：`my-apps`）
   - 选择类型：公开或私有
3. 创建镜像仓库：
   - 点击左侧"镜像仓库"
   - 点击"创建镜像仓库"
   - 命名空间：选择刚创建的命名空间
   - 仓库名称：`ai-travel-planner`
   - 仓库类型：选择"本地仓库"
   - 摘要：填写描述（可选）
   - 点击"下一步" → "创建镜像仓库"

### 步骤2：获取访问凭证（1分钟）

1. 在容器镜像服务控制台，点击右上角用户名
2. 选择"访问凭证"
3. 如果还没有设置密码，点击"设置密码"
4. 设置并确认密码（这是容器镜像服务的专用密码）
5. 记录：
   - 用户名：通常是你的阿里云账号
   - 密码：刚设置的密码

### 步骤3：配置 GitHub Secrets（2分钟）

1. 在 GitHub 仓库页面，点击 `Settings`（设置）
2. 左侧菜单选择 `Secrets and variables` → `Actions`
3. 点击 `New repository secret`，依次添加：

#### 必需配置（4个）

| Secret 名称 | 值 | 说明 |
|------------|-----|------|
| `ALIYUN_REGISTRY_USERNAME` | 你的阿里云账号 | 在访问凭证页面查看 |
| `ALIYUN_REGISTRY_PASSWORD` | 容器镜像服务密码 | 在访问凭证中设置的密码 |
| `ALIYUN_REGISTRY` | `registry.cn-hangzhou.aliyuncs.com` | 根据你的地域选择，见下方 |
| `ALIYUN_NAMESPACE` | 你的命名空间名称 | 例如：`my-apps` |

#### 可选配置（构建时注入环境变量）

如果需要，可以添加以下 Secrets（这些值会在构建时注入到镜像中）：

| Secret 名称 | 说明 |
|------------|------|
| `VITE_SUPABASE_URL` | Supabase URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase Anon Key |
| `VITE_AMAP_API_KEY` | 高德地图 API Key |
| `VITE_DASHSCOPE_API_KEY` | 阿里云通义千问 API Key |
| `VITE_XFYUN_APP_ID` | 科大讯飞 App ID |
| `VITE_XFYUN_API_KEY` | 科大讯飞 API Key |
| `VITE_XFYUN_API_SECRET` | 科大讯飞 API Secret |

**注意**：如果不在构建时注入，这些配置可以在运行时通过设置页面的 UI 配置。

### 步骤4：选择镜像仓库地域

根据你的服务器位置选择合适的地域：

| 地域 | Registry 地址 |
|------|--------------|
| 华东1（杭州） | `registry.cn-hangzhou.aliyuncs.com` |
| 华东2（上海） | `registry.cn-shanghai.aliyuncs.com` |
| 华北2（北京） | `registry.cn-beijing.aliyuncs.com` |
| 华南1（深圳） | `registry.cn-shenzhen.aliyuncs.com` |
| 华北3（张家口） | `registry.cn-zhangjiakou.aliyuncs.com` |
| 华北5（呼和浩特） | `registry.cn-huhehaote.aliyuncs.com` |
| 西南1（成都） | `registry.cn-chengdu.aliyuncs.com` |
| 中国（香港） | `registry.cn-hongkong.aliyuncs.com` |

### 步骤5：测试构建

1. 提交代码到 `main` 或 `master` 分支
2. 或者手动触发：
   - 进入仓库的 `Actions` 标签页
   - 选择 "Build and Push Docker Image to Aliyun" workflow
   - 点击 "Run workflow" → "Run workflow"

### 步骤6：验证镜像

构建完成后，在阿里云容器镜像服务控制台查看：
1. 进入你的镜像仓库
2. 点击"版本管理"
3. 应该能看到新推送的镜像标签

## 使用镜像

### 拉取镜像

```bash
# 登录（使用访问凭证中的用户名和密码）
docker login registry.cn-hangzhou.aliyuncs.com

# 拉取镜像
docker pull registry.cn-hangzhou.aliyuncs.com/your-namespace/ai-travel-planner:latest
```

### 运行容器

```bash
docker run -d \
  --name ai-travel-planner \
  -p 80:80 \
  registry.cn-hangzhou.aliyuncs.com/your-namespace/ai-travel-planner:latest
```

### 使用 docker-compose

创建 `docker-compose.prod.yml`：

```yaml
version: '3.8'

services:
  ai-travel-planner:
    image: registry.cn-hangzhou.aliyuncs.com/your-namespace/ai-travel-planner:latest
    ports:
      - "80:80"
    restart: unless-stopped
```

运行：

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 常见问题

### Q1: 构建失败，提示认证失败

**A**: 检查：
- `ALIYUN_REGISTRY_USERNAME` 是否正确
- `ALIYUN_REGISTRY_PASSWORD` 是否是容器镜像服务的密码（不是阿里云登录密码）
- 密码中是否有特殊字符需要转义

### Q2: 提示找不到镜像仓库

**A**: 检查：
- `ALIYUN_REGISTRY` 是否正确（注意地域）
- `ALIYUN_NAMESPACE` 是否与创建的命名空间名称一致
- 镜像仓库是否已创建

### Q3: 如何更新镜像？

**A**: 
- 推送代码到主分支会自动构建新镜像
- 或者创建版本标签：`git tag v1.0.0 && git push origin v1.0.0`

### Q4: 如何查看构建日志？

**A**: 
- 进入 GitHub 仓库的 `Actions` 标签页
- 点击对应的 workflow run
- 查看详细日志

### Q5: 构建很慢怎么办？

**A**: 
- Workflow 已启用缓存机制，第二次构建会更快
- 可以优化 Dockerfile，减少构建层数
- 使用国内镜像源加速 npm 安装

## 下一步

- 配置自动部署到服务器
- 设置镜像扫描和安全检查
- 配置多环境构建（开发/测试/生产）

