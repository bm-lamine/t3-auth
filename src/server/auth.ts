import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { auth_config } from "auth.config";
import { nanoid } from "nanoid";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Nodemailer from "next-auth/providers/nodemailer";
import { credentials_schema } from "~/app/auth/schema";
import { env } from "~/env";
import { db } from "~/server/db";
import { createUser, getUserByEmail } from "~/server/repository/users";
import { hashPassword, verifyPassword } from "~/utils/password";

export const { signIn, signOut, auth, handlers } = NextAuth({
  ...auth_config,
  adapter: DrizzleAdapter(db),
  session: {
    strategy: "jwt",
    generateSessionToken: () => nanoid(),
    maxAge: 24 * 60 * 60,
    updateAge: 60 * 60,
  },
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsedCredentials = credentials_schema.safeParse(credentials);
        if (parsedCredentials.success) {
          const user = await getUserByEmail(parsedCredentials.data.email);

          if (!user) {
            const user = await createUser({
              ...parsedCredentials.data,
              password: await hashPassword(parsedCredentials.data.password),
            });

            return { ...user, password: undefined };
          }

          const isPasswordValid = await verifyPassword(
            parsedCredentials.data.password,
            user.password,
          );

          if (!isPasswordValid) return null;
          return { ...user, password: undefined };
        }

        return null;
      },
    }),
    Nodemailer({
      server: {
        host: env.EMAIL_SERVER_HOST,
        port: env.MAILPIT_SMTP_PORT,
        from: env.EMAIL_FROM,
        auth: {
          user: env.EMAIL_SERVER_USER,
          pass: env.EMAIL_SERVER_PASSWORD,
        },
      },
    }),
  ],
});
