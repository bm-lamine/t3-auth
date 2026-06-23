import "server-only";

import { eq } from "drizzle-orm";
import { db, schema } from "~/server/db";

export async function getUserByEmail(email: string) {
  const [user] = await db
    .select()
    .from(schema.users)
    .where((u) => eq(u.email, email))
    .limit(1);
  return user ?? null;
}

export async function createUser({
  email,
  password,
}: {
  email: string;
  password: string;
}) {
  const [newUser] = await db
    .insert(schema.users)
    .values({ email, password })
    .returning();
  if (!newUser) throw new Error("Failed to create user");
  return newUser;
}
