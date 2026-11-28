CREATE TABLE "chat_counters" (
	"tenant_id" text PRIMARY KEY NOT NULL,
	"next_ticket_number" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "chat_counters" ADD CONSTRAINT "chat_counters_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;