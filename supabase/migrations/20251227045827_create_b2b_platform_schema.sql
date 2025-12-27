/*
  # B2B Multi-Vendor eCommerce Platform - Core Schema

  ## Overview
  Complete database schema for AI-powered B2B marketplace targeting Nepal market.
  Supports multi-vendor operations, RFQ system, AI-assisted procurement, and negotiations.

  ## New Tables

  ### 1. profiles
  Extended user profiles with role-based access
  - `id` (uuid, references auth.users)
  - `role` (enum: admin, vendor, buyer)
  - `business_name` (text)
  - `email` (text)
  - `phone` (text)
  - `language_preference` (text, default: 'en')
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

  ### 2. vendor_profiles
  Detailed vendor business information and KYC
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `business_type` (text)
  - `pan_number` (text, unique)
  - `vat_number` (text)
  - `verification_status` (enum: pending, verified, rejected)
  - `trust_score` (numeric, 0-100)
  - `total_orders` (integer)
  - `total_revenue` (numeric)
  - `commission_rate` (numeric, default: 5.0)
  - `is_featured` (boolean)
  - `is_active` (boolean)
  - `verified_at` (timestamptz)
  - Additional fields for business details

  ### 3. buyer_profiles
  Buyer business information
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `business_type` (enum: hotel, retailer, distributor, school, hospital, other)
  - `pan_number` (text)
  - `credit_limit` (numeric)
  - `credit_used` (numeric)
  - `total_orders` (integer)
  - `total_spent` (numeric)

  ### 4. addresses
  Multi-address support for vendors and buyers
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `type` (enum: billing, shipping, warehouse)
  - `label` (text)
  - `district` (text)
  - `city` (text)
  - `area` (text)
  - `postal_code` (text)
  - `is_default` (boolean)

  ### 5. categories
  Product categorization hierarchy
  - `id` (uuid, primary key)
  - `parent_id` (uuid, self-reference)
  - `name_en` (text)
  - `name_ne` (text)
  - `slug` (text, unique)
  - `icon` (text)
  - `order` (integer)

  ### 6. products
  Vendor product listings with bulk pricing
  - `id` (uuid, primary key)
  - `vendor_id` (uuid, references vendor_profiles)
  - `category_id` (uuid, references categories)
  - `name_en` (text)
  - `name_ne` (text)
  - `description_en` (text)
  - `description_ne` (text)
  - `sku` (text, unique)
  - `moq` (integer, minimum order quantity)
  - `base_price` (numeric)
  - `stock_quantity` (integer)
  - `unit` (text)
  - `images` (jsonb)
  - `specifications` (jsonb)
  - `is_active` (boolean)
  - `average_rating` (numeric)
  - `total_reviews` (integer)
  - Timestamps

  ### 7. tiered_pricing
  Bulk pricing tiers for products
  - `id` (uuid, primary key)
  - `product_id` (uuid, references products)
  - `min_quantity` (integer)
  - `max_quantity` (integer)
  - `price_per_unit` (numeric)
  - `discount_percentage` (numeric)

  ### 8. rfqs (Request for Quotations)
  AI-assisted procurement requests from buyers
  - `id` (uuid, primary key)
  - `buyer_id` (uuid, references buyer_profiles)
  - `title` (text)
  - `description` (text)
  - `ai_extracted_data` (jsonb) - AI-parsed requirements
  - `category_id` (uuid, references categories)
  - `quantity` (integer)
  - `budget_min` (numeric)
  - `budget_max` (numeric)
  - `delivery_district` (text)
  - `delivery_city` (text)
  - `deadline` (timestamptz)
  - `status` (enum: draft, published, in_bidding, negotiating, awarded, cancelled, completed)
  - `quality_requirements` (text)
  - `additional_requirements` (jsonb)
  - `ai_confidence_score` (numeric)
  - `admin_approved` (boolean)
  - `view_count` (integer)
  - Timestamps

  ### 9. rfq_bids
  Vendor bids on RFQs
  - `id` (uuid, primary key)
  - `rfq_id` (uuid, references rfqs)
  - `vendor_id` (uuid, references vendor_profiles)
  - `price_per_unit` (numeric)
  - `total_price` (numeric)
  - `delivery_timeline` (text)
  - `delivery_cost` (numeric)
  - `message` (text)
  - `status` (enum: submitted, shortlisted, rejected, accepted, withdrawn)
  - `ai_match_score` (numeric) - AI-calculated compatibility
  - Timestamps

  ### 10. negotiations
  Negotiation messages between buyers and vendors
  - `id` (uuid, primary key)
  - `rfq_id` (uuid, references rfqs)
  - `bid_id` (uuid, references rfq_bids)
  - `sender_id` (uuid, references profiles)
  - `message_type` (enum: message, price_offer, counter_offer)
  - `message` (text)
  - `offer_amount` (numeric)
  - `ai_suggestion` (jsonb) - AI-generated suggestions
  - Timestamps

  ### 11. orders
  Confirmed orders from RFQs or direct purchases
  - `id` (uuid, primary key)
  - `order_number` (text, unique)
  - `buyer_id` (uuid, references buyer_profiles)
  - `vendor_id` (uuid, references vendor_profiles)
  - `rfq_id` (uuid, references rfqs, nullable)
  - `total_amount` (numeric)
  - `tax_amount` (numeric)
  - `delivery_cost` (numeric)
  - `commission_amount` (numeric)
  - `payment_method` (text)
  - `payment_status` (enum: pending, paid, failed, refunded)
  - `order_status` (enum: confirmed, processing, shipped, delivered, cancelled)
  - `delivery_address_id` (uuid, references addresses)
  - `billing_address_id` (uuid, references addresses)
  - `expected_delivery` (timestamptz)
  - `delivered_at` (timestamptz)
  - Timestamps

  ### 12. order_items
  Line items for orders
  - `id` (uuid, primary key)
  - `order_id` (uuid, references orders)
  - `product_id` (uuid, references products)
  - `quantity` (integer)
  - `price_per_unit` (numeric)
  - `total_price` (numeric)
  - `specifications` (jsonb)

  ### 13. reviews
  Product and vendor reviews
  - `id` (uuid, primary key)
  - `order_id` (uuid, references orders)
  - `product_id` (uuid, references products, nullable)
  - `vendor_id` (uuid, references vendor_profiles)
  - `buyer_id` (uuid, references buyer_profiles)
  - `rating` (integer, 1-5)
  - `title` (text)
  - `comment` (text)
  - `ai_sentiment` (text) - AI-analyzed sentiment
  - `is_verified_purchase` (boolean)
  - `helpful_count` (integer)
  - Timestamps

  ### 14. saved_suppliers
  Buyer's saved/favorite vendors
  - `id` (uuid, primary key)
  - `buyer_id` (uuid, references buyer_profiles)
  - `vendor_id` (uuid, references vendor_profiles)
  - `notes` (text)
  - Timestamps

  ### 15. ai_interactions
  Log of AI assistant interactions for improvement
  - `id` (uuid, primary key)
  - `user_id` (uuid, references profiles)
  - `session_id` (text)
  - `interaction_type` (text)
  - `user_input` (text)
  - `ai_response` (jsonb)
  - `extracted_data` (jsonb)
  - `confidence_score` (numeric)
  - `feedback` (text)
  - Timestamps

  ## Security
  - RLS enabled on all tables
  - Policies restrict access based on user roles
  - Buyers can only see their own data
  - Vendors can only manage their products/bids
  - Admins have full access for moderation
*/

-- Create enums
CREATE TYPE user_role AS ENUM ('admin', 'vendor', 'buyer');
CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE business_type AS ENUM ('hotel', 'retailer', 'distributor', 'school', 'hospital', 'manufacturer', 'other');
CREATE TYPE address_type AS ENUM ('billing', 'shipping', 'warehouse');
CREATE TYPE rfq_status AS ENUM ('draft', 'published', 'in_bidding', 'negotiating', 'awarded', 'cancelled', 'completed');
CREATE TYPE bid_status AS ENUM ('submitted', 'shortlisted', 'rejected', 'accepted', 'withdrawn');
CREATE TYPE message_type AS ENUM ('message', 'price_offer', 'counter_offer');
CREATE TYPE payment_status AS ENUM ('pending', 'paid', 'failed', 'refunded');
CREATE TYPE order_status AS ENUM ('confirmed', 'processing', 'shipped', 'delivered', 'cancelled');

-- 1. Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
  role user_role NOT NULL,
  business_name text NOT NULL,
  email text NOT NULL,
  phone text,
  language_preference text DEFAULT 'en',
  avatar_url text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. Vendor profiles
CREATE TABLE IF NOT EXISTS vendor_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  business_type text NOT NULL,
  pan_number text UNIQUE,
  vat_number text,
  registration_number text,
  business_address text,
  website text,
  verification_status verification_status DEFAULT 'pending',
  verification_notes text,
  trust_score numeric DEFAULT 50 CHECK (trust_score >= 0 AND trust_score <= 100),
  total_orders integer DEFAULT 0,
  total_revenue numeric DEFAULT 0,
  commission_rate numeric DEFAULT 5.0,
  is_featured boolean DEFAULT false,
  is_active boolean DEFAULT true,
  verified_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 3. Buyer profiles
CREATE TABLE IF NOT EXISTS buyer_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  business_type business_type NOT NULL,
  pan_number text,
  business_address text,
  credit_limit numeric DEFAULT 0,
  credit_used numeric DEFAULT 0,
  total_orders integer DEFAULT 0,
  total_spent numeric DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 4. Addresses
CREATE TABLE IF NOT EXISTS addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  type address_type NOT NULL,
  label text,
  contact_person text,
  contact_phone text,
  district text NOT NULL,
  city text NOT NULL,
  area text,
  street_address text,
  postal_code text,
  landmark text,
  latitude numeric,
  longitude numeric,
  is_default boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 5. Categories
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  name_en text NOT NULL,
  name_ne text,
  slug text UNIQUE NOT NULL,
  description text,
  icon text,
  image_url text,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 6. Products
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES vendor_profiles(id) ON DELETE CASCADE,
  category_id uuid NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  name_en text NOT NULL,
  name_ne text,
  description_en text NOT NULL,
  description_ne text,
  sku text UNIQUE NOT NULL,
  moq integer DEFAULT 1,
  base_price numeric NOT NULL CHECK (base_price >= 0),
  stock_quantity integer DEFAULT 0,
  unit text NOT NULL,
  images jsonb DEFAULT '[]'::jsonb,
  specifications jsonb DEFAULT '{}'::jsonb,
  is_active boolean DEFAULT true,
  average_rating numeric DEFAULT 0 CHECK (average_rating >= 0 AND average_rating <= 5),
  total_reviews integer DEFAULT 0,
  total_sales integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 7. Tiered pricing
CREATE TABLE IF NOT EXISTS tiered_pricing (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  min_quantity integer NOT NULL CHECK (min_quantity > 0),
  max_quantity integer CHECK (max_quantity IS NULL OR max_quantity >= min_quantity),
  price_per_unit numeric NOT NULL CHECK (price_per_unit >= 0),
  discount_percentage numeric DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- 8. RFQs
CREATE TABLE IF NOT EXISTS rfqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES buyer_profiles(id) ON DELETE CASCADE,
  rfq_number text UNIQUE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  ai_extracted_data jsonb DEFAULT '{}'::jsonb,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  budget_min numeric,
  budget_max numeric,
  delivery_district text,
  delivery_city text,
  delivery_address text,
  deadline timestamptz,
  status rfq_status DEFAULT 'draft',
  quality_requirements text,
  additional_requirements jsonb DEFAULT '{}'::jsonb,
  ai_confidence_score numeric,
  admin_approved boolean DEFAULT false,
  admin_notes text,
  view_count integer DEFAULT 0,
  bid_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  published_at timestamptz,
  completed_at timestamptz
);

-- 9. RFQ Bids
CREATE TABLE IF NOT EXISTS rfq_bids (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,
  vendor_id uuid NOT NULL REFERENCES vendor_profiles(id) ON DELETE CASCADE,
  price_per_unit numeric NOT NULL CHECK (price_per_unit >= 0),
  total_price numeric NOT NULL CHECK (total_price >= 0),
  delivery_timeline text NOT NULL,
  delivery_cost numeric DEFAULT 0,
  message text,
  specifications jsonb DEFAULT '{}'::jsonb,
  status bid_status DEFAULT 'submitted',
  ai_match_score numeric,
  admin_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(rfq_id, vendor_id)
);

-- 10. Negotiations
CREATE TABLE IF NOT EXISTS negotiations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rfq_id uuid NOT NULL REFERENCES rfqs(id) ON DELETE CASCADE,
  bid_id uuid REFERENCES rfq_bids(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message_type message_type NOT NULL,
  message text,
  offer_amount numeric,
  ai_suggestion jsonb DEFAULT '{}'::jsonb,
  is_read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- 11. Orders
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  buyer_id uuid NOT NULL REFERENCES buyer_profiles(id) ON DELETE RESTRICT,
  vendor_id uuid NOT NULL REFERENCES vendor_profiles(id) ON DELETE RESTRICT,
  rfq_id uuid REFERENCES rfqs(id) ON DELETE SET NULL,
  bid_id uuid REFERENCES rfq_bids(id) ON DELETE SET NULL,
  subtotal numeric NOT NULL CHECK (subtotal >= 0),
  tax_amount numeric DEFAULT 0,
  delivery_cost numeric DEFAULT 0,
  commission_amount numeric DEFAULT 0,
  total_amount numeric NOT NULL CHECK (total_amount >= 0),
  payment_method text,
  payment_status payment_status DEFAULT 'pending',
  payment_reference text,
  order_status order_status DEFAULT 'confirmed',
  delivery_address_id uuid REFERENCES addresses(id),
  billing_address_id uuid REFERENCES addresses(id),
  notes text,
  expected_delivery timestamptz,
  shipped_at timestamptz,
  delivered_at timestamptz,
  cancelled_at timestamptz,
  cancellation_reason text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 12. Order items
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  sku text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  price_per_unit numeric NOT NULL CHECK (price_per_unit >= 0),
  total_price numeric NOT NULL CHECK (total_price >= 0),
  specifications jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- 13. Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  vendor_id uuid NOT NULL REFERENCES vendor_profiles(id) ON DELETE CASCADE,
  buyer_id uuid NOT NULL REFERENCES buyer_profiles(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title text,
  comment text,
  ai_sentiment text,
  quality_score integer CHECK (quality_score >= 1 AND quality_score <= 5),
  delivery_score integer CHECK (delivery_score >= 1 AND delivery_score <= 5),
  service_score integer CHECK (service_score >= 1 AND service_score <= 5),
  is_verified_purchase boolean DEFAULT true,
  helpful_count integer DEFAULT 0,
  vendor_response text,
  responded_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(order_id, product_id, buyer_id)
);

-- 14. Saved suppliers
CREATE TABLE IF NOT EXISTS saved_suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES buyer_profiles(id) ON DELETE CASCADE,
  vendor_id uuid NOT NULL REFERENCES vendor_profiles(id) ON DELETE CASCADE,
  notes text,
  created_at timestamptz DEFAULT now(),
  UNIQUE(buyer_id, vendor_id)
);

-- 15. AI interactions log
CREATE TABLE IF NOT EXISTS ai_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  session_id text NOT NULL,
  interaction_type text NOT NULL,
  user_input text,
  ai_response jsonb,
  extracted_data jsonb,
  confidence_score numeric,
  feedback text,
  feedback_rating integer CHECK (feedback_rating >= 1 AND feedback_rating <= 5),
  created_at timestamptz DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_vendor_profiles_user_id ON vendor_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_vendor_profiles_verification ON vendor_profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_buyer_profiles_user_id ON buyer_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_addresses_user_id ON addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_categories_slug ON categories(slug);
CREATE INDEX IF NOT EXISTS idx_products_vendor_id ON products(vendor_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_tiered_pricing_product_id ON tiered_pricing(product_id);
CREATE INDEX IF NOT EXISTS idx_rfqs_buyer_id ON rfqs(buyer_id);
CREATE INDEX IF NOT EXISTS idx_rfqs_status ON rfqs(status);
CREATE INDEX IF NOT EXISTS idx_rfqs_category_id ON rfqs(category_id);
CREATE INDEX IF NOT EXISTS idx_rfq_bids_rfq_id ON rfq_bids(rfq_id);
CREATE INDEX IF NOT EXISTS idx_rfq_bids_vendor_id ON rfq_bids(vendor_id);
CREATE INDEX IF NOT EXISTS idx_negotiations_rfq_id ON negotiations(rfq_id);
CREATE INDEX IF NOT EXISTS idx_negotiations_sender_id ON negotiations(sender_id);
CREATE INDEX IF NOT EXISTS idx_orders_buyer_id ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_vendor_id ON orders(vendor_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(order_status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_vendor_id ON reviews(vendor_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE buyer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE tiered_pricing ENABLE ROW LEVEL SECURITY;
ALTER TABLE rfqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE rfq_bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE negotiations ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_interactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RLS Policies for vendor_profiles
CREATE POLICY "Vendors can view own profile"
  ON vendor_profiles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Vendors can update own profile"
  ON vendor_profiles FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Buyers can view verified vendors"
  ON vendor_profiles FOR SELECT
  TO authenticated
  USING (
    verification_status = 'verified' AND is_active = true
  );

CREATE POLICY "Admins can manage all vendor profiles"
  ON vendor_profiles FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RLS Policies for buyer_profiles
CREATE POLICY "Buyers can view own profile"
  ON buyer_profiles FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Buyers can update own profile"
  ON buyer_profiles FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins can view all buyer profiles"
  ON buyer_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RLS Policies for addresses
CREATE POLICY "Users can manage own addresses"
  ON addresses FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- RLS Policies for categories
CREATE POLICY "Anyone can view active categories"
  ON categories FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can manage categories"
  ON categories FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RLS Policies for products
CREATE POLICY "Vendors can manage own products"
  ON products FOR ALL
  TO authenticated
  USING (
    vendor_id IN (
      SELECT id FROM vendor_profiles WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    vendor_id IN (
      SELECT id FROM vendor_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Buyers can view active products"
  ON products FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Admins can view all products"
  ON products FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RLS Policies for tiered_pricing
CREATE POLICY "Vendors can manage own product pricing"
  ON tiered_pricing FOR ALL
  TO authenticated
  USING (
    product_id IN (
      SELECT p.id FROM products p
      INNER JOIN vendor_profiles vp ON p.vendor_id = vp.id
      WHERE vp.user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view tiered pricing"
  ON tiered_pricing FOR SELECT
  TO authenticated
  USING (true);

-- RLS Policies for rfqs
CREATE POLICY "Buyers can manage own RFQs"
  ON rfqs FOR ALL
  TO authenticated
  USING (
    buyer_id IN (
      SELECT id FROM buyer_profiles WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    buyer_id IN (
      SELECT id FROM buyer_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Vendors can view published RFQs"
  ON rfqs FOR SELECT
  TO authenticated
  USING (
    status IN ('published', 'in_bidding', 'negotiating') AND
    EXISTS (
      SELECT 1 FROM vendor_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all RFQs"
  ON rfqs FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RLS Policies for rfq_bids
CREATE POLICY "Vendors can manage own bids"
  ON rfq_bids FOR ALL
  TO authenticated
  USING (
    vendor_id IN (
      SELECT id FROM vendor_profiles WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    vendor_id IN (
      SELECT id FROM vendor_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Buyers can view bids on own RFQs"
  ON rfq_bids FOR SELECT
  TO authenticated
  USING (
    rfq_id IN (
      SELECT r.id FROM rfqs r
      INNER JOIN buyer_profiles bp ON r.buyer_id = bp.id
      WHERE bp.user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all bids"
  ON rfq_bids FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RLS Policies for negotiations
CREATE POLICY "Users can view negotiations they're part of"
  ON negotiations FOR SELECT
  TO authenticated
  USING (
    sender_id = auth.uid() OR
    rfq_id IN (
      SELECT r.id FROM rfqs r
      INNER JOIN buyer_profiles bp ON r.buyer_id = bp.id
      WHERE bp.user_id = auth.uid()
    ) OR
    bid_id IN (
      SELECT rb.id FROM rfq_bids rb
      INNER JOIN vendor_profiles vp ON rb.vendor_id = vp.id
      WHERE vp.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create negotiations"
  ON negotiations FOR INSERT
  TO authenticated
  WITH CHECK (sender_id = auth.uid());

-- RLS Policies for orders
CREATE POLICY "Buyers can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    buyer_id IN (
      SELECT id FROM buyer_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Vendors can view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    vendor_id IN (
      SELECT id FROM vendor_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Vendors can update own orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (
    vendor_id IN (
      SELECT id FROM vendor_profiles WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    vendor_id IN (
      SELECT id FROM vendor_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage all orders"
  ON orders FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RLS Policies for order_items
CREATE POLICY "Users can view order items for their orders"
  ON order_items FOR SELECT
  TO authenticated
  USING (
    order_id IN (
      SELECT o.id FROM orders o
      INNER JOIN buyer_profiles bp ON o.buyer_id = bp.id
      WHERE bp.user_id = auth.uid()
    ) OR
    order_id IN (
      SELECT o.id FROM orders o
      INNER JOIN vendor_profiles vp ON o.vendor_id = vp.id
      WHERE vp.user_id = auth.uid()
    ) OR
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- RLS Policies for reviews
CREATE POLICY "Buyers can create reviews for own orders"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    buyer_id IN (
      SELECT id FROM buyer_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view product reviews"
  ON reviews FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Vendors can respond to reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (
    vendor_id IN (
      SELECT id FROM vendor_profiles WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    vendor_id IN (
      SELECT id FROM vendor_profiles WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for saved_suppliers
CREATE POLICY "Buyers can manage own saved suppliers"
  ON saved_suppliers FOR ALL
  TO authenticated
  USING (
    buyer_id IN (
      SELECT id FROM buyer_profiles WHERE user_id = auth.uid()
    )
  )
  WITH CHECK (
    buyer_id IN (
      SELECT id FROM buyer_profiles WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for ai_interactions
CREATE POLICY "Users can view own AI interactions"
  ON ai_interactions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can create AI interactions"
  ON ai_interactions FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid() OR user_id IS NULL);

CREATE POLICY "Admins can view all AI interactions"
  ON ai_interactions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
    )
  );

-- Functions to auto-generate numbers
CREATE OR REPLACE FUNCTION generate_rfq_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.rfq_number := 'RFQ-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(nextval('rfq_number_seq')::TEXT, 6, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE IF NOT EXISTS rfq_number_seq;

CREATE TRIGGER set_rfq_number
  BEFORE INSERT ON rfqs
  FOR EACH ROW
  WHEN (NEW.rfq_number IS NULL)
  EXECUTE FUNCTION generate_rfq_number();

CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.order_number := 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(nextval('order_number_seq')::TEXT, 6, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE IF NOT EXISTS order_number_seq;

CREATE TRIGGER set_order_number
  BEFORE INSERT ON orders
  FOR EACH ROW
  WHEN (NEW.order_number IS NULL)
  EXECUTE FUNCTION generate_order_number();

-- Function to update timestamps
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add update triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_vendor_profiles_updated_at BEFORE UPDATE ON vendor_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_buyer_profiles_updated_at BEFORE UPDATE ON buyer_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_addresses_updated_at BEFORE UPDATE ON addresses FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_categories_updated_at BEFORE UPDATE ON categories FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_rfqs_updated_at BEFORE UPDATE ON rfqs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_rfq_bids_updated_at BEFORE UPDATE ON rfq_bids FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_orders_updated_at BEFORE UPDATE ON orders FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER update_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at();
