import { Router, type IRouter } from "express";
import { db, journalTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/journal", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const entries = await db
    .select()
    .from(journalTable)
    .where(eq(journalTable.userId, req.userId!))
    .orderBy(desc(journalTable.tradeDate));
  res.json(entries);
});

router.post("/journal", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { pair, timeframe, entryPrice, stopLoss, tp1, tp2, tp3, direction, result, pnl, notes, analysisId, tradeDate } =
    req.body;

  if (!pair || !timeframe || !entryPrice || !stopLoss || !tp1 || !direction) {
    res.status(400).json({ error: "pair, timeframe, entryPrice, stopLoss, tp1, and direction are required" });
    return;
  }

  const [entry] = await db
    .insert(journalTable)
    .values({
      userId: req.userId!,
      pair,
      timeframe,
      entryPrice,
      stopLoss,
      tp1,
      tp2: tp2 ?? null,
      tp3: tp3 ?? null,
      direction,
      result: result ?? null,
      pnl: pnl ?? null,
      notes: notes ?? null,
      analysisId: analysisId ?? null,
      tradeDate: tradeDate ? new Date(tradeDate) : new Date(),
    })
    .returning();

  res.status(201).json(entry);
});

router.get("/journal/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [entry] = await db
    .select()
    .from(journalTable)
    .where(and(eq(journalTable.id, id), eq(journalTable.userId, req.userId!)));

  if (!entry) {
    res.status(404).json({ error: "Journal entry not found" });
    return;
  }
  res.json(entry);
});

router.patch("/journal/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const { result, pnl, notes, tp2, tp3 } = req.body;
  const updateData: Record<string, unknown> = {};
  if (result !== undefined) updateData.result = result;
  if (pnl !== undefined) updateData.pnl = pnl;
  if (notes !== undefined) updateData.notes = notes;
  if (tp2 !== undefined) updateData.tp2 = tp2;
  if (tp3 !== undefined) updateData.tp3 = tp3;

  const [entry] = await db
    .update(journalTable)
    .set(updateData)
    .where(and(eq(journalTable.id, id), eq(journalTable.userId, req.userId!)))
    .returning();

  if (!entry) {
    res.status(404).json({ error: "Journal entry not found" });
    return;
  }
  res.json(entry);
});

router.delete("/journal/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [entry] = await db
    .delete(journalTable)
    .where(and(eq(journalTable.id, id), eq(journalTable.userId, req.userId!)))
    .returning();

  if (!entry) {
    res.status(404).json({ error: "Journal entry not found" });
    return;
  }
  res.json({ message: "Deleted" });
});

export default router;
