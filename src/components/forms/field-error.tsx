import { XIcon } from "@phosphor-icons/react";
import type React from "react";
import { cn } from "~/lib/utils";

export function FieldError({ children, className }: FormErrorProps) {
  return (
    <p
      className={cn(
        "text-destructive flex items-center justify-start gap-x-1 text-xs font-medium lowercase",
        className,
      )}
    >
      <XIcon />
      {children}
    </p>
  );
}

export type FormErrorProps = {
  children: React.ReactNode;
  className?: string;
};
