"use client";

import {
  ArrowRightIcon,
  AtIcon,
  ExclamationMarkIcon,
} from "@phosphor-icons/react";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { loginWithCredentials } from "~/app/auth/actions";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group";
import { Label } from "~/components/ui/label";
import { PasswordInput } from "~/components/ui/password-input";

export default function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";

  const [errorMessage, formAction, isPending] = useActionState(
    loginWithCredentials,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-3">
      <div className="flex-1 rounded-lg px-6 pt-8 pb-4">
        <h1 className={`mb-3 text-2xl`}>Please log in to continue.</h1>
        <div className="grid w-full gap-y-4">
          <div className="grid gap-y-2">
            <Label htmlFor="email">Email</Label>
            <InputGroup>
              <InputGroupInput
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email address"
                required
              />
              <InputGroupAddon>
                <AtIcon />
              </InputGroupAddon>
            </InputGroup>
          </div>
          <div className="grid gap-y-2">
            <label htmlFor="password">Password</label>
            <PasswordInput id="password" name="password" required />
          </div>
        </div>
        <Input type="hidden" name="redirectTo" value={callbackUrl} />
        <Button className="mt-4 w-full" aria-disabled={isPending}>
          Log in <ArrowRightIcon />
        </Button>
        <div
          className="flex h-8 items-end space-x-1"
          aria-live="polite"
          aria-atomic="true"
        >
          {errorMessage && (
            <>
              <ExclamationMarkIcon className="h-5 w-5 text-red-500" />
              <p className="text-sm text-red-500">{errorMessage}</p>
            </>
          )}
        </div>
      </div>
    </form>
  );
}
