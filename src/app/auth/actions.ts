"use server";

import { AuthError } from "next-auth";
import { signIn } from "~/server/auth";
import { tryCatch } from "~/utils/try-catch";

export async function loginWithCredentials(
  prevState: string | undefined,
  formData: FormData,
) {
  const { error } = await tryCatch(signIn("credentials", formData));
  if (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return "Invalid credentials";
        default:
          return "Something went wrong";
      }
    }
    throw error;
  }
}
