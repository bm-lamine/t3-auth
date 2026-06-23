import { createEnv } from "@t3-oss/env-nextjs";
import * as v from "valibot";

export const env = createEnv({
  /**
   * Specify your server-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars.
   */
  server: {
    DATABASE_URL: v.pipe(v.string(), v.url()),
    BETTER_AUTH_SECRET: v.pipe(v.string(), v.trim()),
    BETTER_AUTH_URL: v.pipe(v.string(), v.url(), v.trim()),
    EMAIL_SERVER_USER: v.pipe(v.string(), v.trim()),
    EMAIL_SERVER_PASSWORD: v.pipe(v.string(), v.trim()),
    EMAIL_SERVER_HOST: v.pipe(v.string(), v.trim()),
    MAILPIT_SMTP_PORT: v.pipe(v.string(), v.transform(Number)),
    MAILPIT_WEB_PORT: v.pipe(v.string(), v.transform(Number)),
    EMAIL_FROM: v.pipe(v.string(), v.trim()),
    REDIS_URL: v.pipe(v.string(), v.url()),

    NODE_ENV: v.fallback(
      v.picklist(["development", "test", "production"]),
      "development",
    ),
  },

  /**
   * Specify your client-side environment variables schema here. This way you can ensure the app
   * isn't built with invalid env vars. To expose them to the client, prefix them with
   * `NEXT_PUBLIC_`.
   */
  client: {
    // NEXT_PUBLIC_CLIENTVAR: z.string(),
  },

  /**
   * You can't destruct `process.env` as a regular object in the Next.js edge runtimes (e.g.
   * middlewares) or client-side so we need to destruct manually.
   */
  runtimeEnv: {
    DATABASE_URL: process.env.DATABASE_URL,
    NODE_ENV: process.env.NODE_ENV,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
    EMAIL_SERVER_USER: process.env.EMAIL_SERVER_USER,
    EMAIL_SERVER_PASSWORD: process.env.EMAIL_SERVER_PASSWORD,
    MAILPIT_SMTP_PORT: process.env.MAILPIT_SMTP_PORT,
    MAILPIT_WEB_PORT: process.env.MAILPIT_WEB_PORT,
    EMAIL_FROM: process.env.EMAIL_FROM,
    EMAIL_SERVER_HOST: process.env.EMAIL_SERVER_HOST,
    REDIS_URL: process.env.REDIS_URL,
    // NEXT_PUBLIC_CLIENTVAR: process.env.NEXT_PUBLIC_CLIENTVAR,
  },
  /**
   * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially
   * useful for Docker builds.
   */
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  /**
   * Makes it so that empty strings are treated as undefined. `SOME_VAR: z.string()` and
   * `SOME_VAR=''` will throw an error.
   */
  emptyStringAsUndefined: true,
});
