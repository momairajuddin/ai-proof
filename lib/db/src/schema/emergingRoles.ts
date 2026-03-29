import { pgTable, serial, text, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const emergingRolesTable = pgTable("emerging_roles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  skills: jsonb("skills").notNull(),
  trainingPlan: jsonb("training_plan").notNull(),
});

export const insertEmergingRoleSchema = createInsertSchema(emergingRolesTable).omit({ id: true });
export type InsertEmergingRole = z.infer<typeof insertEmergingRoleSchema>;
export type EmergingRole = typeof emergingRolesTable.$inferSelect;
