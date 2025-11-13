# Supabase数据库快速设置指南

## 一键设置步骤

### 方法一：使用SQL Editor（推荐）

1. **登录Supabase控制台**
   - 访问：https://supabase.com/dashboard
   - 选择项目：`oepljofuueeuqvikmapf`

2. **打开SQL Editor**
   - 点击左侧导航栏的 **"SQL Editor"**
   - 点击 **"New query"** 创建新查询

3. **执行SQL脚本**
   - **推荐使用**：`supabase/schema-safe.sql`（可安全重复执行）
   - 或者使用：`supabase/schema.sql`（首次设置）

4. **复制SQL内容**
   - 打开 `supabase/schema-safe.sql` 文件
   - 复制所有内容（Ctrl+A, Ctrl+C）

5. **粘贴到SQL Editor**
   - 在SQL Editor中粘贴（Ctrl+V）
   - 点击 **"Run"** 按钮执行

6. **查看执行结果**
   - 如果成功，会显示 "Success. No rows returned"
   - 如果有NOTICE消息，表示验证通过

### 方法二：分步执行

如果一次性执行失败，可以分步执行：

#### 步骤1：创建表

```sql
-- 复制 supabase/schema.sql 中的表创建部分（第1-46行）
-- 执行创建表的SQL
```

#### 步骤2：创建索引

```sql
-- 复制 supabase/schema.sql 中的索引创建部分（第48-54行）
-- 执行创建索引的SQL
```

#### 步骤3：启用RLS

```sql
-- 复制 supabase/schema.sql 中的RLS启用部分（第56-59行）
-- 执行启用RLS的SQL
```

#### 步骤4：创建策略

```sql
-- 复制 supabase/schema.sql 中的策略创建部分（第61-144行）
-- 执行创建策略的SQL
```

## 验证设置

执行以下SQL验证设置是否成功：

```sql
-- 检查表是否存在
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('travel_plans', 'itinerary_items', 'expenses');

-- 预期结果：应该返回3行
```

```sql
-- 检查RLS是否启用
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
  AND tablename IN ('travel_plans', 'itinerary_items', 'expenses');

-- 预期结果：所有表的rowsecurity应该为true
```

```sql
-- 检查策略数量
SELECT COUNT(*) as policy_count
FROM pg_policies 
WHERE schemaname = 'public' 
  AND tablename IN ('travel_plans', 'itinerary_items', 'expenses');

-- 预期结果：应该返回12（每个表4个策略）
```

## 完成标志

设置成功后，您应该看到：

✅ 在Table Editor中能看到3个表：
- `travel_plans`
- `itinerary_items`
- `expenses`

✅ 每个表都有：
- 正确的字段和类型
- RLS已启用（表格旁边有锁图标🔒）
- 相关的索引

✅ 在Authentication中：
- 可以注册新用户
- 用户可以登录

## 测试连接

1. **启动开发服务器**
   ```bash
   npm run dev
   ```

2. **访问应用**
   - 打开浏览器：http://localhost:3000

3. **注册测试用户**
   - 点击"立即注册"
   - 输入邮箱和密码
   - 注册成功后登录

4. **创建测试计划**
   - 点击"创建新行程"
   - 填写表单
   - 点击"创建行程"

5. **检查数据**
   - 在Supabase控制台的Table Editor中
   - 查看 `travel_plans` 表
   - 应该能看到刚创建的旅行计划

## 常见问题

### Q1: 执行SQL时出现"relation already exists"错误

**A**: 使用 `schema-safe.sql` 文件，它使用了 `DROP POLICY IF EXISTS` 来避免这个错误。

### Q2: 执行SQL时出现"policy already exists"错误

**A**: 使用 `schema-safe.sql` 文件，它会先删除现有策略再创建。

### Q3: 无法看到表数据

**A**: 
- 检查RLS是否启用
- 检查策略是否正确创建
- 确保用户已登录（auth.uid()不为null）

### Q4: 无法插入数据

**A**:
- 检查策略是否正确
- 确保用户已登录
- 检查浏览器控制台的错误信息

## 下一步

数据库设置完成后：

1. ✅ 测试用户注册和登录
2. ✅ 测试创建旅行计划
3. ✅ 测试AI生成行程
4. ✅ 测试地图显示
5. ✅ 测试费用管理

## 需要帮助？

- 查看详细指南：`SUPABASE_SETUP.md`
- 查看SQL文件：`supabase/schema.sql` 或 `supabase/schema-safe.sql`
- 检查Supabase文档：https://supabase.com/docs

