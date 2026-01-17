# Repository Pattern

This directory contains the Data Access Layer using the Repository Pattern.

## Purpose

Repositories abstract database operations from business logic, providing:

- Centralized data access code
- Testability through interface-based design
- Consistent error handling
- Query optimization opportunities

## Usage

```typescript
import { UserRepository } from "@/data/repositories/user.repository";

// Create repository instance
const userRepo = new UserRepository();

// Use repository methods
const user = await userRepo.findById("user-id");
const allUsers = await userRepo.findAll({ limit: 10 });
```

## Creating New Repositories

1. Extend `BaseRepository<T>` with your entity type
2. Set the `tableName` property
3. Add entity-specific query methods

```typescript
import { BaseRepository } from "./base.repository";
import type { User } from "@/domain/entities";

export class UserRepository extends BaseRepository<User> {
  protected tableName = "users";

  async findByEmail(email: string): Promise<User | null> {
    const { data, error } = await this.client
      .from(this.tableName)
      .select("*")
      .eq("email", email)
      .single();

    if (error) return null;
    return data;
  }
}
```

## Best Practices

- Keep repositories focused on data access only
- Put business logic in the Domain layer
- Use DTOs for input validation (from validators)
- Handle errors consistently
