import { pgTable, text, serial, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const analysesTable = pgTable("analyses", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  pair: text("pair").notNull(),
  timeframe: text("timeframe").notNull(),
  imageUrl: text("image_url").notNull(),
  status: text("status").notNull().default("pending"),
  marketBias: text("market_bias"),
  detectedPatterns: text("detected_patterns"),
  scalpingEntry: text("scalping_entry"),
  swingEntry: text("swing_entry"),
  stopLoss: text("stop_loss"),
  tp1: text("tp1"),
  tp2: text("tp2"),
  tp3: text("tp3"),
  riskRewardRatio: text("risk_reward_ratio"),
  confidenceScore: integer("confidence_score"),
  setupFound: boolean("setup_found").notNull().default(false),
  rawResponse: text("raw_response"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAnalysisSchema = createInsertSchema(analysesTable).omit({ id: true, createdAt: true });
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analysesTable.$inferSelect;
