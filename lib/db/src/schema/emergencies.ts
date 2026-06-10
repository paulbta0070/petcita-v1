import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const emergenciesTable = pgTable("emergencies", {
  id: serial("id").primaryKey(),
  petId: integer("pet_id"),
  petName: text("pet_name").notNull(),
  clientId: integer("client_id"),
  clientName: text("client_name").notNull(),
  description: text("description").notNull(),
  severity: text("severity").notNull().default("medio"),
  status: text("status").notNull().default("abierto"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertEmergencySchema = createInsertSchema(emergenciesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertEmergency = z.infer<typeof insertEmergencySchema>;
export type Emergency = typeof emergenciesTable.$inferSelect;
