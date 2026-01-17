// User Repository
// Database access for user operations

import {
  createServerClient,
  type ServerSupabaseClient,
} from "@/lib/supabase/server";
import type { User } from "@/domain/entities";

export interface UserRecord {
  id: string;
  email: string;
  password_hash: string;
  name: string;
  role: "requester" | "approver" | "admin" | "finance";
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export class UserRepository {
  private client: ServerSupabaseClient;

  constructor(client?: ServerSupabaseClient) {
    this.client = client || createServerClient();
  }

  /**
   * Find user by email (for login)
   */
  async findByEmail(email: string): Promise<UserRecord | null> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from("users")
      .select("*")
      .eq("email", email.toLowerCase())
      .eq("is_active", true)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null; // Not found
      throw error;
    }

    return data as UserRecord;
  }

  /**
   * Find user by ID (for session validation)
   */
  async findById(id: string): Promise<UserRecord | null> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from("users")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null;
      throw error;
    }

    return data as UserRecord;
  }

  /**
   * Create a new user
   */
  async create(user: {
    email: string;
    password_hash: string;
    name: string;
    role: User["role"];
  }): Promise<UserRecord> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from("users")
      .insert({
        email: user.email.toLowerCase(),
        password_hash: user.password_hash,
        name: user.name,
        role: user.role,
        is_active: true,
      })
      .select()
      .single();

    if (error) throw error;
    return data as UserRecord;
  }

  /**
   * Update user's last login timestamp (optional)
   */
  async updateLastLogin(id: string): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (this.client as any)
      .from("users")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", id);
  }

  /**
   * Find users by role
   */
  async findByRole(role: User["role"]): Promise<UserRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from("users")
      .select("*")
      .eq("role", role)
      .eq("is_active", true);

    if (error) throw error;
    return (data as UserRecord[]) || [];
  }

  async findAll(): Promise<UserRecord[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data as UserRecord[]) || [];
  }
}
