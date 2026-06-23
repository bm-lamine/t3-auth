"use client";

import { SignoutButton } from "~/components/features/auth/SignOutButton";
import { useSession } from "~/lib/auth-client";

export default function DashboardPage() {
  const { data, error } = useSession();
  if (error || !data) return null;

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="flex flex-col items-center justify-center gap-4">
        <p>You are logged in, {data.user.name}</p>
        <SignoutButton />
      </div>
    </div>
  );
}
