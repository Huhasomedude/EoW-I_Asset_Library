import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const reviews = pgTable("s12_reviews", {
  id: serial("id").primaryKey(),
  verdict: text("verdict").notNull(),
  note: text("note").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
