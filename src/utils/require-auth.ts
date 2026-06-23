"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "~/server/auth";

export async function requireAuth() {
  const ctx = await auth.api.getSession({
    headers: await headers(),
  });

  if (!ctx) {
    console.log("Unauthorized Attempt");
    return redirect("/auth/sign-in");
  }

  return ctx;
}

export async function requireGuest() {
  const ctx = await auth.api.getSession({
    headers: await headers(),
  });

  if (ctx) {
    console.log("Authorized Attempt");
    return redirect("/dashboard");
  }
}
