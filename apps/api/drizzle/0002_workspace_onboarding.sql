CREATE TABLE "workspaceResources" (
	"id" text PRIMARY KEY NOT NULL,
	"tenantId" text NOT NULL,
	"kind" text NOT NULL,
	"data" jsonb NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "onboarded" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "workspaceResources" ADD CONSTRAINT "workspaceResources_tenantId_tenants_id_fk" FOREIGN KEY ("tenantId") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "workspace_resources_tenant_kind_idx" ON "workspaceResources" USING btree ("tenantId","kind");