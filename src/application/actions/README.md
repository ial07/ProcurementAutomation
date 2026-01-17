# Server Actions

This directory contains Next.js Server Actions for form submissions and mutations.

## Purpose

Server Actions provide:

- Type-safe server-side mutations
- Progressive enhancement (works without JS)
- Direct database access without API routes
- Built-in form handling

## Usage

```typescript
// actions/auth.ts
"use server";

import { createSession } from "@/lib/auth";
import { loginInputSchema } from "@/domain/validators";

export async function loginAction(formData: FormData) {
  const result = loginInputSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!result.success) {
    return { error: "Invalid input" };
  }

  // Validate credentials and create session
  // ...
}
```

## In Components

```tsx
"use client";

import { loginAction } from "@/application/actions/auth";

export function LoginForm() {
  return (
    <form action={loginAction}>
      <input name="email" type="email" required />
      <input name="password" type="password" required />
      <button type="submit">Login</button>
    </form>
  );
}
```

## Best Practices

1. Always validate input with Zod schemas
2. Return structured responses `{ success: boolean; error?: string; data?: T }`
3. Handle errors gracefully
4. Use revalidatePath/revalidateTag after mutations
5. Keep actions focused and single-purpose
