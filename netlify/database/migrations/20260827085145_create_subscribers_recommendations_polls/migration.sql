CREATE TABLE "poll_votes" (
	"id" serial PRIMARY KEY,
	"poll_slug" text NOT NULL,
	"option_key" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "recommendations" (
	"id" serial PRIMARY KEY,
	"article_slug" text NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "subscribers" (
	"id" serial PRIMARY KEY,
	"email" text NOT NULL,
	"source" text DEFAULT 'site' NOT NULL,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE INDEX "poll_votes_poll_slug_idx" ON "poll_votes" ("poll_slug");--> statement-breakpoint
CREATE INDEX "recommendations_article_slug_idx" ON "recommendations" ("article_slug");--> statement-breakpoint
CREATE UNIQUE INDEX "subscribers_email_key" ON "subscribers" ("email");