# 多阶段构建
# 阶段1: 构建阶段
FROM node:20-alpine AS builder

WORKDIR /app

# 复制package文件
COPY package.json package-lock.json* ./

# 安装依赖
RUN npm ci

# 复制源代码
COPY . .

# 构建参数（环境变量）
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
ARG VITE_AMAP_API_KEY
ARG VITE_DASHSCOPE_API_KEY
ARG VITE_XFYUN_APP_ID
ARG VITE_XFYUN_API_KEY
ARG VITE_XFYUN_API_SECRET

# 设置环境变量
ENV VITE_SUPABASE_URL=$VITE_SUPABASE_URL
ENV VITE_SUPABASE_ANON_KEY=$VITE_SUPABASE_ANON_KEY
ENV VITE_AMAP_API_KEY=$VITE_AMAP_API_KEY
ENV VITE_DASHSCOPE_API_KEY=$VITE_DASHSCOPE_API_KEY
ENV VITE_XFYUN_APP_ID=$VITE_XFYUN_APP_ID
ENV VITE_XFYUN_API_KEY=$VITE_XFYUN_API_KEY
ENV VITE_XFYUN_API_SECRET=$VITE_XFYUN_API_SECRET

# 构建应用
RUN npm run build

# 阶段2: 生产阶段
FROM nginx:alpine

# 复制构建结果到nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# 复制nginx配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

# 暴露端口
EXPOSE 80

# 启动nginx
CMD ["nginx", "-g", "daemon off;"]

