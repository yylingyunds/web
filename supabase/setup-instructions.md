# Supabase数据库设置说明

## 快速设置步骤

### 1. 登录Supabase控制台

访问：https://supabase.com/dashboard
- 项目URL: https://oepljofuueeuqvikmapf.supabase.co
- 选择项目：`oepljofuueeuqvikmapf`

### 2. 打开SQL Editor

1. 点击左侧导航栏的 **"SQL Editor"**
2. 点击 **"New query"** 创建新查询

### 3. 执行SQL脚本

**方法一：一次性执行（推荐）**

1. 打开 `supabase/schema.sql` 文件
2. 复制所有内容
3. 粘贴到SQL Editor
4. 点击 **"Run"** 按钮

**方法二：使用Supabase CLI（如果已安装）**

```bash
supabase db reset
```

### 4. 验证设置

执行以下SQL验证：

```sql
-- 检查表是否存在
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('travel_plans', 'itinerary_items', 'expenses');

-- 检查RLS是否启用
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN ('travel_plans', 'itinerary_items', 'expenses');
```

## 预期结果

执行成功后，您应该看到：
- ✅ 3个表已创建：`travel_plans`、`itinerary_items`、`expenses`
- ✅ 6个索引已创建
- ✅ RLS已启用（所有表的rowsecurity为true）
- ✅ 12个RLS策略已创建（每个表4个策略）

## 常见错误处理

### 错误：relation already exists
- **原因**：表已存在
- **解决**：SQL使用了 `IF NOT EXISTS`，可以安全地重复执行

### 错误：policy already exists
- **原因**：策略已存在
- **解决**：先删除现有策略，或忽略错误继续执行

### 错误：permission denied
- **原因**：权限不足
- **解决**：确保使用项目所有者账户执行SQL

## 完成标志

设置完成后，在Table Editor中应该能看到：
- `travel_plans` 表
- `itinerary_items` 表
- `expenses` 表

每个表都应该显示：
- 正确的字段和类型
- RLS已启用（表格旁边有锁图标）
- 相关的索引

## 测试连接

设置完成后，可以在应用中测试：
1. 注册新用户
2. 创建旅行计划
3. 查看数据是否正确保存

## 需要帮助？

- 查看详细指南：`SUPABASE_SETUP.md`
- 检查Supabase文档：https://supabase.com/docs
- 查看SQL文件：`supabase/schema.sql`

