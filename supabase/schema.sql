-- 创建旅行计划表
CREATE TABLE IF NOT EXISTS travel_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  destination TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  budget DECIMAL(10, 2) NOT NULL,
  travelers INTEGER NOT NULL,
  preferences TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'planned', 'completed')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建行程项表
CREATE TABLE IF NOT EXISTS itinerary_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES travel_plans(id) ON DELETE CASCADE,
  day INTEGER NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('attraction', 'restaurant', 'accommodation', 'transport', 'other')),
  name TEXT NOT NULL,
  description TEXT,
  location JSONB NOT NULL DEFAULT '{}',
  cost DECIMAL(10, 2) NOT NULL DEFAULT 0,
  duration INTEGER NOT NULL DEFAULT 60,
  "order" INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建费用记录表
CREATE TABLE IF NOT EXISTS expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES travel_plans(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('transport', 'accommodation', 'food', 'attraction', 'shopping', 'other')),
  description TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'CNY',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_travel_plans_user_id ON travel_plans(user_id);
CREATE INDEX IF NOT EXISTS idx_travel_plans_status ON travel_plans(status);
CREATE INDEX IF NOT EXISTS idx_itinerary_items_plan_id ON itinerary_items(plan_id);
CREATE INDEX IF NOT EXISTS idx_itinerary_items_day ON itinerary_items(day);
CREATE INDEX IF NOT EXISTS idx_expenses_plan_id ON expenses(plan_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date);

-- 启用Row Level Security (RLS)
ALTER TABLE travel_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- 创建RLS策略：用户只能访问自己的数据
CREATE POLICY "Users can view their own travel plans" ON travel_plans
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own travel plans" ON travel_plans
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own travel plans" ON travel_plans
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own travel plans" ON travel_plans
  FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view itinerary items of their own plans" ON itinerary_items
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM travel_plans
      WHERE travel_plans.id = itinerary_items.plan_id
      AND travel_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert itinerary items to their own plans" ON itinerary_items
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM travel_plans
      WHERE travel_plans.id = itinerary_items.plan_id
      AND travel_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update itinerary items of their own plans" ON itinerary_items
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM travel_plans
      WHERE travel_plans.id = itinerary_items.plan_id
      AND travel_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete itinerary items of their own plans" ON itinerary_items
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM travel_plans
      WHERE travel_plans.id = itinerary_items.plan_id
      AND travel_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view expenses of their own plans" ON expenses
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM travel_plans
      WHERE travel_plans.id = expenses.plan_id
      AND travel_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert expenses to their own plans" ON expenses
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM travel_plans
      WHERE travel_plans.id = expenses.plan_id
      AND travel_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update expenses of their own plans" ON expenses
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM travel_plans
      WHERE travel_plans.id = expenses.plan_id
      AND travel_plans.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete expenses of their own plans" ON expenses
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM travel_plans
      WHERE travel_plans.id = expenses.plan_id
      AND travel_plans.user_id = auth.uid()
    )
  );

