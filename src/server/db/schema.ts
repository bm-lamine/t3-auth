// Example model schema from the Drizzle docs
// https://orm.drizzle.team/docs/sql-schema-declaration

import { pgTableCreator, primaryKey } from "drizzle-orm/pg-core";
import { nanoid } from "nanoid";
import type { AdapterAccountType } from "next-auth/adapters";

/**
 * This is an example of how to use the multi-project schema feature of Drizzle ORM. Use the same
 * database instance for multiple projects.
 *
 * @see https://orm.drizzle.team/docs/goodies#multi-project-schema
 */
export const getId = () => nanoid();
export const createTable = pgTableCreator((name) => `t3-auth_${name}`);

export const users = createTable("users", (d) => ({
  id: d.text().primaryKey().$defaultFn(getId),
  name: d.varchar({ length: 256 }),
  email: d.varchar({ length: 256 }).notNull().unique(),
  password: d.varchar({ length: 256 }).notNull(),
  emailVerified: d.timestamp({ withTimezone: true, mode: "date" }),
  image: d.text(),
  createdAt: d
    .timestamp({ withTimezone: true })
    .$defaultFn(() => /* @__PURE__ */ new Date())
    .notNull(),
  updatedAt: d.timestamp({ withTimezone: true }).$onUpdate(() => new Date()),
}));

export const accounts = createTable(
  "account",
  (d) => ({
    userId: d
      .text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: d.text("type").$type<AdapterAccountType>().notNull(),
    provider: d.text("provider").notNull(),
    providerAccountId: d.text("providerAccountId").notNull(),
    refresh_token: d.text("refresh_token"),
    access_token: d.text("access_token"),
    expires_at: d.integer("expires_at"),
    token_type: d.text("token_type"),
    scope: d.text("scope"),
    id_token: d.text("id_token"),
    session_state: d.text("session_state"),
  }),
  (account) => [
    {
      compoundKey: primaryKey({
        columns: [account.provider, account.providerAccountId],
      }),
    },
  ],
);

// export const sessions = createTable("session", (d) => ({
//   sessionToken: d.text("sessionToken").primaryKey(),
//   userId: d
//     .text("userId")
//     .notNull()
//     .references(() => users.id, { onDelete: "cascade" }),
//   expires: d.timestamp("expires", { mode: "date" }).notNull(),
// }));

export const verificationTokens = createTable(
  "verificationToken",
  (d) => ({
    identifier: d.text("identifier").notNull(),
    token: d.text("token").notNull(),
    expires: d.timestamp("expires", { mode: "date" }).notNull(),
  }),
  (verificationToken) => [
    {
      compositePk: primaryKey({
        columns: [verificationToken.identifier, verificationToken.token],
      }),
    },
  ],
);

export const authenticators = createTable(
  "authenticator",
  (d) => ({
    credentialID: d.text("credentialID").notNull().unique(),
    userId: d
      .text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    providerAccountId: d.text("providerAccountId").notNull(),
    credentialPublicKey: d.text("credentialPublicKey").notNull(),
    counter: d.integer("counter").notNull(),
    credentialDeviceType: d.text("credentialDeviceType").notNull(),
    credentialBackedUp: d.boolean("credentialBackedUp").notNull(),
    transports: d.text("transports"),
  }),
  (authenticator) => [
    {
      compositePK: primaryKey({
        columns: [authenticator.userId, authenticator.credentialID],
      }),
    },
  ],
);
