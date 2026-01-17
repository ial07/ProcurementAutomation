-- Users Table Migration
-- Run this in your Supabase SQL Editor

-- Create user role enum
CREATE TYPE user_role AS ENUM ('requester', 'approver', 'admin', 'finance');

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role user_role NOT NULL DEFAULT 'requester',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index on email for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Create trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();

-- Insert demo users (passwords are hashed versions of 'password123')
-- In production, generate these with bcrypt!
-- These hashes are for demonstration only

-- Hash for 'password123' with bcrypt (12 rounds)
-- You should generate real hashes using the app's hashPassword function

INSERT INTO users (email, password_hash, name, role) VALUES
  ('admin@gmail.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.E/vpzj6C/F6Tce', 'Admin User', 'admin'),
  ('approver@gmail.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.E/vpzj6C/F6Tce', 'Approver User', 'approver'),
  ('requester@gmail.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.E/vpzj6C/F6Tce', 'Requester User', 'requester'),
  ('finance@gmail.com', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.E/vpzj6C/F6Tce', 'Finance User', 'finance')
ON CONFLICT (email) DO NOTHING;

-- Note: The password hash above is for 'password123'
-- For production, use proper password hashing!
