import { Router, type IRouter } from "express";
import { db, journalTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/statistics", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const entries = await db
    .select()
    .from(journalTable)
    .where(eq(journalTable.userId, req.userId!));

  const closedEntries = entries.filter((e) => e.result === "Win" || e.result === "Loss");
  const wins = closedEntries.filter((e) => e.result === "Win").length;
  const losses = closedEntries.filter((e) => e.result === "Loss").length;
  const totalTrades = closedEntries.length;
  const winRate = totalTrades > 0 ? (wins / totalTrades) * 100 : 0;

  // Calculate average RR from entries that have numeric pnl
  const pnlValues = closedEntries
    .map((e) => parseFloat(e.pnl ?? ""))
    .filter((v) => !isNaN(v));

  const totalPnl = pnlValues.reduce((sum, v) => sum + v, 0);
  const winPnl = closedEntries
    .filter((e) => e.result === "Win")
    .map((e) => parseFloat(e.pnl ?? ""))
    .filter((v) => !isNaN(v) && v > 0);
  const lossPnl = closedEntries
    .filter((e) => e.result === "Loss")
    .map((e) => Math.abs(parseFloat(e.pnl ?? "")))
    .filter((v) => !isNaN(v) && v > 0);

  const grossWin = winPnl.reduce((sum, v) => sum + v, 0);
  const grossLoss = lossPnl.reduce((sum, v) => sum + v, 0);
  const profitFactor = grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? 999 : 0;

  const averageRR = totalTrades > 0 ? winRate / 100 / Math.max(1 - winRate / 100, 0.01) : 0;

  res.json({
    totalTrades,
    wins,
    losses,
    winRate: parseFloat(winRate.toFixed(2)),
    averageRR: parseFloat(averageRR.toFixed(2)),
    profitFactor: parseFloat(profitFactor.toFixed(2)),
    totalPnl: parseFloat(totalPnl.toFixed(2)),
  });
});

router.get("/statistics/pair-breakdown", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const entries = await db
    .select()
    .from(journalTable)
    .where(eq(journalTable.userId, req.userId!));

  const closedEntries = entries.filter((e) => e.result === "Win" || e.result === "Loss");

  const byPair: Record<string, { total: number; wins: number; losses: number }> = {};
  for (const e of closedEntries) {
    if (!byPair[e.pair]) byPair[e.pair] = { total: 0, wins: 0, losses: 0 };
    byPair[e.pair].total++;
    if (e.result === "Win") byPair[e.pair].wins++;
    else byPair[e.pair].losses++;
  }

  const breakdown = Object.entries(byPair).map(([pair, stats]) => ({
    pair,
    total: stats.total,
    wins: stats.wins,
    losses: stats.losses,
    winRate: parseFloat(((stats.wins / stats.total) * 100).toFixed(2)),
  }));

  res.json(breakdown);
});

export default router;
