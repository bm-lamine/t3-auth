import { Suspense } from "react";
import LoginForm from "~/components/features/auth/SignInWithCredentials";
import { SignInWithMagicLink } from "~/components/features/auth/SignInWithMagicLink";

export default function LoginPage() {
  return (
    <main className="flex items-center justify-center md:h-screen">
      <div className="relative mx-auto flex w-full max-w-100 flex-col space-y-2.5 p-4 md:-mt-32">
        <Suspense>
          <LoginForm />
          <SignInWithMagicLink />
        </Suspense>
      </div>
    </main>
  );
}
