"use client";

import {
  Field,
  Form,
  reset,
  setErrors,
  useForm,
  type SubmitHandler,
} from "@formisch/react";
import { AtIcon } from "@phosphor-icons/react";
import { BetterAuthError } from "better-auth";
import { toast } from "sonner";
import * as v from "valibot";
import { FieldError } from "~/components/forms/field-error";
import { Button } from "~/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "~/components/ui/input-group";
import { Label } from "~/components/ui/label";
import { signIn } from "~/lib/auth-client";

const schema = v.object({
  email: v.pipe(
    v.string("please enter your email"),
    v.email("invalid email address"),
    v.trim(),
  ),
});

export function SignInWithMagicLink() {
  const form = useForm({ schema });

  const handleSubmit: SubmitHandler<typeof schema> = async (output) => {
    const { error } = await signIn.magicLink({
      email: output.email,
      newUserCallbackURL: "/welcome",
      callbackURL: "/dashboard",
    });

    if (error) {
      if (error instanceof BetterAuthError)
        setErrors(form, { path: ["email"], errors: [error.message] });
      toast.error("Something went wrong, please try again later.");
    }

    toast.success("Magic link sent!, please verify your inbox");
    reset(form);
  };

  return (
    <Form
      of={form}
      onSubmit={handleSubmit}
      className="grid gap-y-4"
      id="magic-link-form"
    >
      <Field of={form} path={["email"]}>
        {(field) => (
          <div className="grid gap-y-2">
            <Label htmlFor="email">Email</Label>
            <InputGroup>
              <InputGroupInput
                id="email"
                value={field.input}
                placeholder="user@example.com"
                aria-invalid={field.errors !== null}
                {...field.props}
              />
              <InputGroupAddon>
                <AtIcon />
              </InputGroupAddon>
            </InputGroup>

            {field.errors && (
              <FieldError>
                {field.errors.map((message) => message).join(", ")}
              </FieldError>
            )}
          </div>
        )}
      </Field>

      <Button type="submit" form="magic-link-form" disabled={form.isSubmitting}>
        Sign In with Magic Link
      </Button>
    </Form>
  );
}
