"use server";

import { auth as getSession } from "~/server/auth";

export async function View({ guest, auth }: Props) {
  const session = await getSession();
  return session ? auth : guest;
}

export type Props = {
  auth: React.ReactNode;
  guest: React.ReactNode;
};
