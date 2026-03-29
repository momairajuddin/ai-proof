import { pgTable, serial, text, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const rolesTable = pgTable("roles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  riskLevel: text("risk_level").notNull(),
  explanation: text("explanation").notNull(),
  transformedRole: text("transformed_role"),
  transformedDescription: text("transformed_description"),
  trainingPlan: jsonb("training_plan").notNull(),
});

export const insertRoleSchema = createInsertSchema(rolesTable).omit({ id: true });
export type InsertRole = z.infer<typeof insertRoleSchema>;
export type Role = typeof rolesTable.$inferSelect;
