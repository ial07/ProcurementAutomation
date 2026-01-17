-- ============================================
-- Migration: Add vendor_id to purchase_requests
-- ============================================

-- Add vendor_id column to link PR to selected vendor
ALTER TABLE purchase_requests
ADD COLUMN vendor_id UUID REFERENCES vendors(id);

-- Add AI recommendation context (stores ranked list + reasoning)
ALTER TABLE purchase_requests
ADD COLUMN ai_vendor_recommendation JSONB;

-- Create index for vendor lookups
CREATE INDEX idx_pr_vendor ON purchase_requests(vendor_id);

-- ============================================
-- DONE! Run this migration in Supabase SQL Editor
-- ============================================
