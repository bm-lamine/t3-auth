import { auth_config } from "auth.config";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { credentials_schema } from "~/app/auth/schema";
import { createUser, getUserByEmail } from "~/server/repository/users";
import { hashPassword, verifyPassword } from "~/utils/password";

export const { signIn, signOut, auth, handlers } = NextAuth({
  ...auth_config,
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

            return {
              ...user,
              password: undefined,
            };
          }

          const isPasswordValid = await verifyPassword(
            parsedCredentials.data.password,
            user.password,
          );

          if (!isPasswordValid) return null;

          return {
            ...user,
            password: undefined,
          };
        }

        console.log("Invalid credentials");
        return null;
      },
    }),
  ],
});
