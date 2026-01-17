// Base Repository Pattern
// Provides common CRUD operations for all repositories
// Note: This is a simplified version for foundation setup.
// Concrete implementations should use typed Supabase queries.

import {
  createServerClient,
  type ServerSupabaseClient,
} from "@/lib/supabase/server";

export interface BaseEntity {
  id: string;
  created_at: string;
  updated_at: string;
}

export interface RepositoryOptions {
  client?: ServerSupabaseClient;
}

/**
 * Abstract base repository with common CRUD operations
 * Extend this class for specific entity repositories
 *
 * @example
 * ```typescript
 * class UserRepository extends BaseRepository<User> {
 *   protected tableName = 'users' as const;
 *
 *   async findByEmail(email: string) {
 *     const { data, error } = await this.client
 *       .from('users')
 *       .select('*')
 *       .eq('email', email)
 *       .single();
 *     if (error) return null;
 *     return data;
 *   }
 * }
 * ```
 */
export abstract class BaseRepository<T extends BaseEntity> {
  protected client: ServerSupabaseClient;
  protected abstract tableName: string;

  constructor(options?: RepositoryOptions) {
    this.client = options?.client || createServerClient();
  }

  /**
   * Get the Supabase client for custom queries
   * Use this for type-safe queries in concrete implementations
   */
  protected getClient(): ServerSupabaseClient {
    return this.client;
  }

  /**
   * Find entity by ID
   * Override in concrete implementation for full type safety
   */
  async findById(id: string): Promise<T | null> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null; // Not found
      throw error;
    }

    return data as T;
  }

  /**
   * Find all entities with optional pagination
   * Override in concrete implementation for full type safety
   */
  async findAll(options?: {
    limit?: number;
    offset?: number;
    orderBy?: keyof T;
    orderDirection?: "asc" | "desc";
  }): Promise<T[]> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let query = (this.client as any).from(this.tableName).select("*");

    if (options?.orderBy) {
      query = query.order(options.orderBy as string, {
        ascending: options.orderDirection !== "desc",
      });
    }

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    if (options?.offset) {
      query = query.range(
        options.offset,
        options.offset + (options.limit || 10) - 1
      );
    }

    const { data, error } = await query;

    if (error) throw error;
    return (data as T[]) || [];
  }

  /**
   * Create a new entity
   * Override in concrete implementation for full type safety
   */
  async create(
    entity: Omit<T, "id" | "created_at" | "updated_at">
  ): Promise<T> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .insert(entity)
      .select()
      .single();

    if (error) throw error;
    return data as T;
  }

  /**
   * Update an entity by ID
   * Override in concrete implementation for full type safety
   */
  async update(
    id: string,
    updates: Partial<Omit<T, "id" | "created_at">>
  ): Promise<T> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (this.client as any)
      .from(this.tableName)
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as T;
  }

  /**
   * Delete an entity by ID
   */
  async delete(id: string): Promise<void> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (this.client as any)
      .from(this.tableName)
      .delete()
      .eq("id", id);

    if (error) throw error;
  }

  /**
   * Count total entities
   */
  async count(): Promise<number> {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { count, error } = await (this.client as any)
      .from(this.tableName)
      .select("*", { count: "exact", head: true });

    if (error) throw error;
    return count || 0;
  }
}
