"use server";

import Link from "next/link";
import { SignoutButton } from "~/components/features/auth/signout-button";
import { auth } from "~/server/auth";

export default async function DashboardPage() {
  const ctx = await auth();

  return (
    <div className="flex min-h-screen items-center justify-center">
      {ctx ? (
        <div className="flex flex-col items-center justify-center gap-4">
          <p>You are logged in, {ctx.user?.name}</p>
          <SignoutButton />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-4">
          <p>You must be logged in to view this page.</p>
          <Link href={"/auth/login"}>Login</Link>
        </div>
      )}
    </div>
  );
}
