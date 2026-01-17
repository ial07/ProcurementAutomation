"use server";

import { UserRepository } from "@/data/repositories/user.repository";
import { getSession } from "@/lib/auth/session";
import { revalidatePath } from "next/cache";
import { hashPassword } from "@/lib/auth/password";

const userRepository = new UserRepository();

export async function getUsers() {
  const session = await getSession();
  if (!session || session.role !== "admin") return [];
  return userRepository.findAll();
}

export async function createUser(data: {
  email: string;
  name: string;
  role: "requester" | "approver" | "admin" | "finance";
}) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    throw new Error("Unauthorized");
  }

  // Create user with temp password
  const tempPassword = "Password123!";
  const hashedPassword = await hashPassword(tempPassword);

  const newUser = await userRepository.create({
    email: data.email,
    name: data.name,
    role: data.role,
    password_hash: hashedPassword,
  });

  revalidatePath("/dashboard/users");
  return newUser;
}
