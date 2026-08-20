-- Z EMBROIDERY - ROW LEVEL SECURITY (RLS) POLICIES & STORAGE (02_rls_policies.sql)

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_order_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_order_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- HELPER FUNCTION TO CHECK IF USER IS ADMIN
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'ADMIN'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. PROFILES POLICIES
CREATE POLICY "Users can view own profile or admins view all"
    ON public.profiles FOR SELECT
    USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "Users can update own profile"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id);

-- 2. PRODUCTS / COLLECTIONS POLICIES (Public read, Admin write)
CREATE POLICY "Public read published products"
    ON public.products FOR SELECT
    USING (published = true OR public.is_admin());

CREATE POLICY "Admin full manage products"
    ON public.products FOR ALL
    USING (public.is_admin());

CREATE POLICY "Public read collections"
    ON public.collections FOR SELECT
    USING (is_published = true OR public.is_admin());

CREATE POLICY "Admin full manage collections"
    ON public.collections FOR ALL
    USING (public.is_admin());

-- 3. CUSTOM ORDERS POLICIES
CREATE POLICY "Customers view own custom orders or admin all"
    ON public.custom_orders FOR SELECT
    USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Customers create custom orders"
    ON public.custom_orders FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Admin update custom orders"
    ON public.custom_orders FOR UPDATE
    USING (public.is_admin());

-- 4. ORDERS & PAYMENTS POLICIES
CREATE POLICY "Customers view own orders or admin all"
    ON public.orders FOR SELECT
    USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Create orders"
    ON public.orders FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Admin update orders"
    ON public.orders FOR UPDATE
    USING (public.is_admin());

-- 5. REVIEWS POLICIES
CREATE POLICY "Public read approved reviews"
    ON public.reviews FOR SELECT
    USING (is_approved = true OR public.is_admin());

CREATE POLICY "Authenticated users submit reviews"
    ON public.reviews FOR INSERT
    WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Admin manage reviews"
    ON public.reviews FOR ALL
    USING (public.is_admin());

-- 6. WISHLISTS & ADDRESSES
CREATE POLICY "Manage own addresses"
    ON public.addresses FOR ALL
    USING (user_id = auth.uid());

CREATE POLICY "Manage own wishlist"
    ON public.wishlists FOR ALL
    USING (user_id = auth.uid());

-- 7. NOTIFICATIONS
CREATE POLICY "Manage own notifications"
    ON public.notifications FOR ALL
    USING (user_id = auth.uid() OR public.is_admin());

-- SUPABASE STORAGE BUCKET CONFIGURATION
INSERT INTO storage.buckets (id, name, public) VALUES ('product-images', 'product-images', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('gallery-images', 'gallery-images', true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('custom-designs', 'custom-designs', false) ON CONFLICT (id) DO NOTHING;

-- STORAGE RLS POLICIES
CREATE POLICY "Public read product images" ON storage.objects FOR SELECT USING (bucket_id = 'product-images');
CREATE POLICY "Public read gallery images" ON storage.objects FOR SELECT USING (bucket_id = 'gallery-images');
CREATE POLICY "Private customer custom design read" ON storage.objects FOR SELECT USING (bucket_id = 'custom-designs' AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin()));
CREATE POLICY "Upload custom design" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'custom-designs' AND (auth.uid()::text = (storage.foldername(name))[1] OR public.is_admin()));
