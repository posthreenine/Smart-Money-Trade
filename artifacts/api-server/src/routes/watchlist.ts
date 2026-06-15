import { Router, type IRouter } from "express";
import { db, watchlistTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/watchlist", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const items = await db
    .select()
    .from(watchlistTable)
    .where(eq(watchlistTable.userId, req.userId!))
    .orderBy(desc(watchlistTable.createdAt));
  res.json(items);
});

router.post("/watchlist", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const { pair, timeframe, note, alertPrice } = req.body;
  if (!pair || !timeframe) {
    res.status(400).json({ error: "pair and timeframe are required" });
    return;
  }

  const [item] = await db
    .insert(watchlistTable)
    .values({
      userId: req.userId!,
      pair,
      timeframe,
      note: note ?? null,
      alertPrice: alertPrice ?? null,
    })
    .returning();

  res.status(201).json(item);
});

router.patch("/watchlist/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const { note, alertPrice } = req.body;
  const updateData: Record<string, unknown> = {};
  if (note !== undefined) updateData.note = note;
  if (alertPrice !== undefined) updateData.alertPrice = alertPrice;

  const [item] = await db
    .update(watchlistTable)
    .set(updateData)
    .where(and(eq(watchlistTable.id, id), eq(watchlistTable.userId, req.userId!)))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Watchlist item not found" });
    return;
  }
  res.json(item);
});

router.delete("/watchlist/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [item] = await db
    .delete(watchlistTable)
    .where(and(eq(watchlistTable.id, id), eq(watchlistTable.userId, req.userId!)))
    .returning();

  if (!item) {
    res.status(404).json({ error: "Watchlist item not found" });
    return;
  }
  res.json({ message: "Removed from watchlist" });
});

export default router;
