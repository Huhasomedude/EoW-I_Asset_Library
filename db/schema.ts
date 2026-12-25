import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  asset: text("asset").notNull(),
  version: text("version").notNull(),
  decision: text("decision").notNull(), // approve | changes | comment
  reviewer: text("reviewer").notNull(),
  note: text("note").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
