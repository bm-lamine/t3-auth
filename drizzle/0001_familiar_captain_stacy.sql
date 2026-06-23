CREATE TABLE "t3-auth_account" (
	"userId" text NOT NULL,
	"type" text NOT NULL,
	"provider" text NOT NULL,
	"providerAccountId" text NOT NULL,
	"refresh_token" text,
	"access_token" text,
	"expires_at" integer,
	"token_type" text,
	"scope" text,
	"id_token" text,
	"session_state" text
);
--> statement-breakpoint
CREATE TABLE "t3-auth_authenticator" (
	"credentialID" text NOT NULL,
	"userId" text NOT NULL,
	"providerAccountId" text NOT NULL,
	"credentialPublicKey" text NOT NULL,
	"counter" integer NOT NULL,
	"credentialDeviceType" text NOT NULL,
	"credentialBackedUp" boolean NOT NULL,
	"transports" text,
	CONSTRAINT "t3-auth_authenticator_credentialID_unique" UNIQUE("credentialID")
);
--> statement-breakpoint
CREATE TABLE "t3-auth_verificationToken" (
	"identifier" text NOT NULL,
	"token" text NOT NULL,
	"expires" timestamp NOT NULL
);
--> statement-breakpoint
DROP INDEX "name_idx";--> statement-breakpoint
ALTER TABLE "t3-auth_users" ADD COLUMN "emailVerified" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "t3-auth_users" ADD COLUMN "image" text;--> statement-breakpoint
ALTER TABLE "t3-auth_account" ADD CONSTRAINT "t3-auth_account_userId_t3-auth_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."t3-auth_users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "t3-auth_authenticator" ADD CONSTRAINT "t3-auth_authenticator_userId_t3-auth_users_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."t3-auth_users"("id") ON DELETE cascade ON UPDATE no action;