CREATE TABLE "add_on_items" (
	"id" text PRIMARY KEY NOT NULL,
	"tenantId" text NOT NULL,
	"addOnId" text NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"unitPriceCents" integer DEFAULT 0 NOT NULL,
	"currency" text DEFAULT 'USD' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "settings" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "add_on_items" ADD CONSTRAINT "add_on_items_tenantId_tenants_id_fk" FOREIGN KEY ("tenantId") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "add_on_items_tenant_addon_unique" ON "add_on_items" USING btree ("tenantId","addOnId");