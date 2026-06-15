import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const journalTable = pgTable("journal", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  pair: text("pair").notNull(),
  timeframe: text("timeframe").notNull(),
  entryPrice: text("entry_price").notNull(),
  stopLoss: text("stop_loss").notNull(),
  tp1: text("tp1").notNull(),
  tp2: text("tp2"),
  tp3: text("tp3"),
  direction: text("direction").notNull(),
  result: text("result"),
  pnl: text("pnl"),
  notes: text("notes"),
  analysisId: integer("analysis_id"),
  tradeDate: timestamp("trade_date", { withTimezone: true }).notNull().defaultNow(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertJournalSchema = createInsertSchema(journalTable).omit({ id: true, createdAt: true });
export type InsertJournal = z.infer<typeof insertJournalSchema>;
export type Journal = typeof journalTable.$inferSelect;
