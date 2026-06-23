import { Button } from "~/components/ui/button";
import { signOut } from "~/server/auth";

export function SignoutButton() {
  const handleSignout = async () => {
    "use server";
    await signOut({ redirectTo: "/" });
  };

  return <Button onClick={handleSignout}>Sign Out</Button>;
}
