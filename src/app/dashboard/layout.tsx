"use server";

import { requireAuth } from "~/utils/require-auth";

export default async function DashboardLayout({ children }: Props) {
  const ctx = await requireAuth();
  return <div>{children}</div>;
}

type Props = { children: React.ReactNode };
