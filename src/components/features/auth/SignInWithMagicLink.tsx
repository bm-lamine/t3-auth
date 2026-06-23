import { Button } from "~/components/ui/button";
import { signIn } from "~/server/auth";

export function SignInWithMagicLink() {
  return (
    <form
      id="magic-link-form"
      action={async () => {
        "use server";
        await signIn();
      }}
    >
      <Button type="submit" form="magic-link-form">
        Sign In with Magic Link
      </Button>
    </form>
  );
}
