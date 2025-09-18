-- Create users profile table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  phone TEXT,
  location TEXT,
  business_type TEXT,
  language_preference TEXT DEFAULT 'en',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sales table
CREATE TABLE IF NOT EXISTS public.sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_name TEXT,
  customer_phone TEXT,
  total_amount DECIMAL(10,2) NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'cash',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create expenses table
CREATE TABLE IF NOT EXISTS public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  receipt_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create inventory table
CREATE TABLE IF NOT EXISTS public.inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  cost_price DECIMAL(10,2),
  selling_price DECIMAL(10,2) NOT NULL,
  quantity_in_stock INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 5,
  barcode TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create sale_items table (for detailed sales tracking)
CREATE TABLE IF NOT EXISTS public.sale_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id UUID NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
  inventory_id UUID NOT NULL REFERENCES public.inventory(id) ON DELETE CASCADE,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create digital_receipts table
CREATE TABLE IF NOT EXISTS public.digital_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id UUID NOT NULL REFERENCES public.sales(id) ON DELETE CASCADE,
  receipt_number TEXT NOT NULL UNIQUE,
  customer_phone TEXT,
  customer_email TEXT,
  sent_via TEXT, -- 'whatsapp', 'sms', 'email'
  sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create credit_scores table (for BNPL feature)
CREATE TABLE IF NOT EXISTS public.credit_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_phone TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  total_purchases DECIMAL(10,2) DEFAULT 0,
  total_payments DECIMAL(10,2) DEFAULT 0,
  outstanding_balance DECIMAL(10,2) DEFAULT 0,
  payment_history_score INTEGER DEFAULT 0, -- 0-100
  last_transaction_date TIMESTAMP WITH TIME ZONE,
  credit_limit DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, customer_phone)
);

-- Create credit_transactions table
CREATE TABLE IF NOT EXISTS public.credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  credit_score_id UUID NOT NULL REFERENCES public.credit_scores(id) ON DELETE CASCADE,
  sale_id UUID REFERENCES public.sales(id) ON DELETE SET NULL,
  transaction_type TEXT NOT NULL, -- 'purchase', 'payment'
  amount DECIMAL(10,2) NOT NULL,
  due_date DATE,
  paid_date DATE,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'paid', 'overdue'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.digital_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- Create RLS policies for sales
CREATE POLICY "sales_select_own" ON public.sales FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "sales_insert_own" ON public.sales FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "sales_update_own" ON public.sales FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "sales_delete_own" ON public.sales FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for expenses
CREATE POLICY "expenses_select_own" ON public.expenses FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "expenses_insert_own" ON public.expenses FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "expenses_update_own" ON public.expenses FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "expenses_delete_own" ON public.expenses FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for inventory
CREATE POLICY "inventory_select_own" ON public.inventory FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "inventory_insert_own" ON public.inventory FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "inventory_update_own" ON public.inventory FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "inventory_delete_own" ON public.inventory FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for sale_items (through sales relationship)
CREATE POLICY "sale_items_select_own" ON public.sale_items FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.sales WHERE sales.id = sale_items.sale_id AND sales.user_id = auth.uid()));
CREATE POLICY "sale_items_insert_own" ON public.sale_items FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.sales WHERE sales.id = sale_items.sale_id AND sales.user_id = auth.uid()));
CREATE POLICY "sale_items_update_own" ON public.sale_items FOR UPDATE 
USING (EXISTS (SELECT 1 FROM public.sales WHERE sales.id = sale_items.sale_id AND sales.user_id = auth.uid()));
CREATE POLICY "sale_items_delete_own" ON public.sale_items FOR DELETE 
USING (EXISTS (SELECT 1 FROM public.sales WHERE sales.id = sale_items.sale_id AND sales.user_id = auth.uid()));

-- Create RLS policies for digital_receipts (through sales relationship)
CREATE POLICY "digital_receipts_select_own" ON public.digital_receipts FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.sales WHERE sales.id = digital_receipts.sale_id AND sales.user_id = auth.uid()));
CREATE POLICY "digital_receipts_insert_own" ON public.digital_receipts FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.sales WHERE sales.id = digital_receipts.sale_id AND sales.user_id = auth.uid()));
CREATE POLICY "digital_receipts_update_own" ON public.digital_receipts FOR UPDATE 
USING (EXISTS (SELECT 1 FROM public.sales WHERE sales.id = digital_receipts.sale_id AND sales.user_id = auth.uid()));
CREATE POLICY "digital_receipts_delete_own" ON public.digital_receipts FOR DELETE 
USING (EXISTS (SELECT 1 FROM public.sales WHERE sales.id = digital_receipts.sale_id AND sales.user_id = auth.uid()));

-- Create RLS policies for credit_scores
CREATE POLICY "credit_scores_select_own" ON public.credit_scores FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "credit_scores_insert_own" ON public.credit_scores FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "credit_scores_update_own" ON public.credit_scores FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "credit_scores_delete_own" ON public.credit_scores FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for credit_transactions (through credit_scores relationship)
CREATE POLICY "credit_transactions_select_own" ON public.credit_transactions FOR SELECT 
USING (EXISTS (SELECT 1 FROM public.credit_scores WHERE credit_scores.id = credit_transactions.credit_score_id AND credit_scores.user_id = auth.uid()));
CREATE POLICY "credit_transactions_insert_own" ON public.credit_transactions FOR INSERT 
WITH CHECK (EXISTS (SELECT 1 FROM public.credit_scores WHERE credit_scores.id = credit_transactions.credit_score_id AND credit_scores.user_id = auth.uid()));
CREATE POLICY "credit_transactions_update_own" ON public.credit_transactions FOR UPDATE 
USING (EXISTS (SELECT 1 FROM public.credit_scores WHERE credit_scores.id = credit_transactions.credit_score_id AND credit_scores.user_id = auth.uid()));
CREATE POLICY "credit_transactions_delete_own" ON public.credit_transactions FOR DELETE 
USING (EXISTS (SELECT 1 FROM public.credit_scores WHERE credit_scores.id = credit_transactions.credit_score_id AND credit_scores.user_id = auth.uid()));
