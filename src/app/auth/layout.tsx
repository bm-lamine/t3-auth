"use server";

import { requireGuest } from "~/utils/require-auth";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireGuest();
  return <div>{children}</div>;
}
