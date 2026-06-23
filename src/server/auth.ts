import { redisStorage } from "@better-auth/redis-storage";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins";
import { env } from "~/env";
import { db } from "~/server/db";
import { redis } from "./redis";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    debugLogs: env.NODE_ENV !== "production",
    provider: "pg",
  }),

  secondaryStorage: redisStorage({
    client: redis,
    keyPrefix: "t3-auth:",
  }),

  plugins: [
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        console.dir({ email, url }, { depth: null });
      },
    }),
    // make sure this is the last plugin in the array
    nextCookies(),
  ],

  secret: env.BETTER_AUTH_SECRET,
  baseUrl: env.BETTER_AUTH_URL,
});
