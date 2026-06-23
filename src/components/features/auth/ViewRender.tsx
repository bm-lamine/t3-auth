"use client";

import { useSession } from "~/lib/auth-client";

export function View({ guest, auth, loading }: Props) {
  const { data: session, isPending } = useSession();
  if (isPending) return loading;
  return session ? auth : guest;
}

export type Props = {
  auth: React.ReactNode;
  guest: React.ReactNode;
  loading: React.ReactNode | undefined;
};
