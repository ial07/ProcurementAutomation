import { NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { hashPassword } from "@/lib/auth/password";

export async function GET() {
  try {
    const supabase = createServerClient();

    // Check if we can connect
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error: healthError } = await (supabase as any)
      .from("users")
      .select("count", { count: "exact", head: true });

    if (healthError) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Database connection failed. Did you run the migration SQL in Supabase?",
          details: healthError.message,
        },
        { status: 500 }
      );
    }

    // Generate real hash
    const passwordHash = await hashPassword("password123");

    // Demo users to seed
    const users = [
      {
        email: "admin@gmail.com",
        password_hash: passwordHash,
        name: "Admin User",
        role: "admin",
        is_active: true,
      },
      {
        email: "approver@gmail.com",
        password_hash: passwordHash,
        name: "Approver User",
        role: "approver",
        is_active: true,
      },
      {
        email: "requester@gmail.com",
        password_hash: passwordHash,
        name: "Requester User",
        role: "requester",
        is_active: true,
      },
      {
        email: "finance@gmail.com",
        password_hash: passwordHash,
        name: "Finance User",
        role: "finance",
        is_active: true,
      },
    ];

    const results = [];

    for (const user of users) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any)
        .from("users")
        .upsert(user, { onConflict: "email" })
        .select()
        .single();

      results.push({
        email: user.email,
        success: !error,
        error: error?.message,
      });
    }

    return NextResponse.json({
      success: true,
      message: "Seeding completed with dynamic hash",
      results,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        error: "Unexpected error",
        details: String(error),
      },
      { status: 500 }
    );
  }
}
