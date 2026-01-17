-- ============================================
-- AI Procurement Agent - Database Schema
-- Run this in your Supabase SQL Editor
-- ============================================
-- WARNING: This drops and recreates all tables (dev only!)

-- ============================================
-- DROP ALL TABLES FIRST (reverse dependency order)
-- ============================================

DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS invoices CASCADE;
DROP TABLE IF EXISTS goods_receipts CASCADE;
DROP TABLE IF EXISTS purchase_orders CASCADE;
DROP TABLE IF EXISTS approvals CASCADE;
DROP TABLE IF EXISTS purchase_requests CASCADE;
DROP TABLE IF EXISTS vendors CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- ============================================
-- DROP ENUMS
-- ============================================

DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS pr_status CASCADE;
DROP TYPE IF EXISTS approval_status CASCADE;
DROP TYPE IF EXISTS po_status CASCADE;
DROP TYPE IF EXISTS invoice_status CASCADE;
DROP TYPE IF EXISTS activity_action CASCADE;
DROP TYPE IF EXISTS actor_type CASCADE;

-- ============================================
-- CREATE ENUMS
-- ============================================

CREATE TYPE user_role AS ENUM ('requester', 'approver', 'admin', 'finance');
CREATE TYPE pr_status AS ENUM ('draft', 'pending_approval', 'approved', 'rejected', 'cancelled');
CREATE TYPE approval_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE po_status AS ENUM ('draft', 'issued', 'sent', 'acknowledged', 'received', 'completed', 'cancelled');
CREATE TYPE invoice_status AS ENUM ('pending', 'verified', 'flagged', 'paid');
CREATE TYPE activity_action AS ENUM ('created', 'updated', 'approved', 'rejected', 'submitted', 'cancelled', 'ai_processed');
CREATE TYPE actor_type AS ENUM ('user', 'system', 'ai');

-- ============================================
-- HELPER FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- TABLE: users
-- ============================================

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role user_role NOT NULL DEFAULT 'requester',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- TABLE: vendors
-- ============================================

CREATE TABLE vendors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(50),
  address TEXT,
  category VARCHAR(100),
  rating DECIMAL(2,1) CHECK (rating >= 0 AND rating <= 5),
  lead_time_days INTEGER CHECK (lead_time_days > 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID NOT NULL REFERENCES users(id)
);

CREATE INDEX idx_vendors_category ON vendors(category);
CREATE INDEX idx_vendors_created_by ON vendors(created_by);

CREATE TRIGGER vendors_updated_at BEFORE UPDATE ON vendors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- TABLE: purchase_requests
-- ============================================

CREATE TABLE purchase_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  description TEXT NOT NULL,
  ai_summary TEXT,
  ai_category VARCHAR(100),
  estimated_price DECIMAL(15,2),
  currency VARCHAR(3) NOT NULL DEFAULT 'IDR',
  status pr_status NOT NULL DEFAULT 'draft',
  requester_id UUID NOT NULL REFERENCES users(id),
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID NOT NULL REFERENCES users(id)
);

CREATE INDEX idx_pr_status ON purchase_requests(status);
CREATE INDEX idx_pr_requester ON purchase_requests(requester_id);
CREATE INDEX idx_pr_created_at ON purchase_requests(created_at DESC);

CREATE TRIGGER purchase_requests_updated_at BEFORE UPDATE ON purchase_requests
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- TABLE: approvals
-- ============================================

CREATE TABLE approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_request_id UUID NOT NULL REFERENCES purchase_requests(id) ON DELETE CASCADE,
  approver_id UUID NOT NULL REFERENCES users(id),
  status approval_status NOT NULL DEFAULT 'pending',
  comment TEXT,
  decided_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID NOT NULL REFERENCES users(id)
);

CREATE INDEX idx_approvals_pr ON approvals(purchase_request_id);
CREATE INDEX idx_approvals_status ON approvals(status);

CREATE TRIGGER approvals_updated_at BEFORE UPDATE ON approvals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- TABLE: purchase_orders
-- ============================================

CREATE TABLE purchase_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  po_number VARCHAR(50) UNIQUE NOT NULL,
  purchase_request_id UUID NOT NULL REFERENCES purchase_requests(id),
  vendor_id UUID NOT NULL REFERENCES vendors(id),
  total_amount DECIMAL(15,2) NOT NULL CHECK (total_amount > 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'IDR',
  status po_status NOT NULL DEFAULT 'draft',
  issued_at TIMESTAMPTZ,
  pdf_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID NOT NULL REFERENCES users(id)
);

CREATE INDEX idx_po_number ON purchase_orders(po_number);
CREATE INDEX idx_po_status ON purchase_orders(status);
CREATE INDEX idx_po_created_at ON purchase_orders(created_at DESC);

CREATE TRIGGER purchase_orders_updated_at BEFORE UPDATE ON purchase_orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- TABLE: goods_receipts
-- ============================================

CREATE TABLE goods_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id),
  received_by UUID NOT NULL REFERENCES users(id),
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  quantity_received INTEGER NOT NULL CHECK (quantity_received > 0),
  photo_url TEXT,
  notes TEXT,
  is_complete BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID NOT NULL REFERENCES users(id)
);

CREATE INDEX idx_gr_po ON goods_receipts(purchase_order_id);

CREATE TRIGGER goods_receipts_updated_at BEFORE UPDATE ON goods_receipts
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- TABLE: invoices
-- ============================================

CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id),
  invoice_number VARCHAR(100) NOT NULL,
  vendor_id UUID NOT NULL REFERENCES vendors(id),
  total_amount DECIMAL(15,2) NOT NULL CHECK (total_amount > 0),
  currency VARCHAR(3) NOT NULL DEFAULT 'IDR',
  invoice_date DATE NOT NULL,
  due_date DATE,
  pdf_url TEXT,
  ai_extracted_total DECIMAL(15,2),
  ai_extracted_vendor VARCHAR(255),
  ai_extracted_date DATE,
  status invoice_status NOT NULL DEFAULT 'pending',
  validation_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID NOT NULL REFERENCES users(id)
);

CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_invoices_due_date ON invoices(due_date);

CREATE TRIGGER invoices_updated_at BEFORE UPDATE ON invoices
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- TABLE: activity_logs
-- ============================================

CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type VARCHAR(50) NOT NULL,
  entity_id UUID NOT NULL,
  action activity_action NOT NULL,
  actor_id UUID NOT NULL REFERENCES users(id),
  actor_type actor_type NOT NULL DEFAULT 'user',
  details JSONB,
  ip_address INET,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID NOT NULL REFERENCES users(id)
);

CREATE INDEX idx_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_logs_created_at ON activity_logs(created_at DESC);

-- ============================================
-- SEED: Demo Users (passwords set via /api/test/seed)
-- ============================================

INSERT INTO users (email, password_hash, name, role) VALUES
  ('admin@gmail.com', 'TEMP', 'Admin User', 'admin'),
  ('approver@gmail.com', 'TEMP', 'Approver User', 'approver'),
  ('requester@gmail.com', 'TEMP', 'Requester User', 'requester'),
  ('finance@gmail.com', 'TEMP', 'Finance User', 'finance');

-- ============================================
-- DONE! Now visit /api/test/seed to set passwords
-- ============================================
