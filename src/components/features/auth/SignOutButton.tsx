"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { signOut } from "~/lib/auth-client";

export function SignoutButton() {
  const router = useRouter();
  const handleSignout = async () => {
    const { data, error } = await signOut();

    if (error) {
      toast.error("Failed to sign out");
      throw error;
    }

    if (data.success) {
      router.push("/auth/sign-in");
      toast.success("Signed out successfully");
    }
  };

  return <Button onClick={handleSignout}>Sign Out</Button>;
}
