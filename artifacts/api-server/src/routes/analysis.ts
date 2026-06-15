import { Router, type IRouter } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";
import { db, analysesTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../middlewares/auth";
import { logger } from "../lib/logger";

const workspaceRoot = process.cwd().endsWith(path.join("artifacts", "api-server"))
  ? path.resolve(process.cwd(), "../..")
  : process.cwd();

const uploadsDir = path.resolve(workspaceRoot, "artifacts/api-server/uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".png";
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

const ANALYSIS_PROMPT = `You are an expert Smart Money Concepts (SMC) and ICT (Inner Circle Trader) technical analyst. 
Analyze this trading chart screenshot and provide a comprehensive analysis.

Detect and identify if present:
- SMC (Smart Money Concepts) patterns
- ICT (Inner Circle Trader) concepts
- BOS (Break of Structure)
- CHOCH (Change of Character)
- MSS (Market Structure Shift)
- Liquidity zones (Buy Side Liquidity, Sell Side Liquidity)
- Order Blocks (Bullish/Bearish)
- Breaker Blocks
- Mitigation Blocks
- Fair Value Gaps (FVGs)
- Supply and Demand zones
- Key support/resistance levels
- Premium and Discount zones

Based on your analysis, provide:
1. Market Bias (Bullish/Bearish/Neutral)
2. Specific price levels for:
   - Scalping Entry
   - Swing Entry
   - Stop Loss
   - Take Profit 1 (TP1)
   - Take Profit 2 (TP2)
   - Take Profit 3 (TP3)
3. Risk/Reward Ratio
4. Confidence Score (0-100)

CRITICAL RULES:
- NEVER generate random or fake signals
- NEVER use placeholder values
- If the chart does not show a clear valid setup, respond with EXACTLY: NO VALID SETUP FOUND
- Only provide entries if you have HIGH confidence (>60%) in the setup
- Price levels must be derived directly from chart price action

Respond in this exact JSON format:
{
  "setupFound": true/false,
  "marketBias": "Bullish" or "Bearish" or "Neutral" or null,
  "detectedPatterns": "comma-separated list of detected patterns" or null,
  "scalpingEntry": "price level" or null,
  "swingEntry": "price level" or null,
  "stopLoss": "price level" or null,
  "tp1": "price level" or null,
  "tp2": "price level" or null,
  "tp3": "price level" or null,
  "riskRewardRatio": "e.g. 1:3.5" or null,
  "confidenceScore": 0-100 integer or null,
  "reasoning": "brief explanation of the analysis"
}

If no valid setup is found, return:
{
  "setupFound": false,
  "marketBias": null,
  "detectedPatterns": null,
  "scalpingEntry": null,
  "swingEntry": null,
  "stopLoss": null,
  "tp1": null,
  "tp2": null,
  "tp3": null,
  "riskRewardRatio": null,
  "confidenceScore": null,
  "reasoning": "NO VALID SETUP FOUND - explanation of why"
}`;

const router: IRouter = Router();

router.get("/analyses/recent", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const analyses = await db
    .select()
    .from(analysesTable)
    .where(eq(analysesTable.userId, req.userId!))
    .orderBy(desc(analysesTable.createdAt))
    .limit(5);
  res.json(analyses);
});

router.get("/analyses", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const analyses = await db
    .select()
    .from(analysesTable)
    .where(eq(analysesTable.userId, req.userId!))
    .orderBy(desc(analysesTable.createdAt));
  res.json(analyses);
});

router.post("/analyses", requireAuth, upload.single("image"), async (req: AuthRequest, res): Promise<void> => {
  const { pair, timeframe } = req.body;
  const file = req.file;

  if (!pair || !timeframe || !file) {
    res.status(400).json({ error: "pair, timeframe, and image are required" });
    return;
  }

  const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
  if (!GEMINI_API_KEY) {
    res.status(400).json({ error: "GEMINI_API_KEY is not configured. Please set it in your environment secrets." });
    return;
  }

  const imageUrl = `/api/uploads/${file.filename}`;

  const [pending] = await db
    .insert(analysesTable)
    .values({
      userId: req.userId!,
      pair,
      timeframe,
      imageUrl,
      status: "processing",
      setupFound: false,
    })
    .returning();

  try {
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

    const imageData = fs.readFileSync(file.path);
    const base64Image = imageData.toString("base64");
    const mimeType = file.mimetype as "image/jpeg" | "image/png" | "image/webp" | "image/gif";

    const result = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Image,
              },
            },
            { text: ANALYSIS_PROMPT },
          ],
        },
      ],
    });

    const rawText = result.text ?? "";
    logger.info({ analysisId: pending.id, pair, timeframe }, "Gemini analysis complete");

    let parsed: Record<string, unknown> = {};
    try {
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      }
    } catch {
      logger.warn({ rawText }, "Failed to parse Gemini JSON response");
    }

    const [updated] = await db
      .update(analysesTable)
      .set({
        status: "complete",
        marketBias: (parsed.marketBias as string) ?? null,
        detectedPatterns: (parsed.detectedPatterns as string) ?? null,
        scalpingEntry: (parsed.scalpingEntry as string) ?? null,
        swingEntry: (parsed.swingEntry as string) ?? null,
        stopLoss: (parsed.stopLoss as string) ?? null,
        tp1: (parsed.tp1 as string) ?? null,
        tp2: (parsed.tp2 as string) ?? null,
        tp3: (parsed.tp3 as string) ?? null,
        riskRewardRatio: (parsed.riskRewardRatio as string) ?? null,
        confidenceScore: typeof parsed.confidenceScore === "number" ? parsed.confidenceScore : null,
        setupFound: Boolean(parsed.setupFound),
        rawResponse: rawText,
      })
      .where(eq(analysesTable.id, pending.id))
      .returning();

    res.status(201).json(updated);
  } catch (err) {
    logger.error({ err, analysisId: pending.id }, "Gemini analysis failed");
    await db
      .update(analysesTable)
      .set({ status: "error", rawResponse: String(err) })
      .where(eq(analysesTable.id, pending.id));
    res.status(500).json({ error: "Analysis failed. Check your GEMINI_API_KEY and try again." });
  }
});

router.get("/analyses/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [analysis] = await db
    .select()
    .from(analysesTable)
    .where(and(eq(analysesTable.id, id), eq(analysesTable.userId, req.userId!)));

  if (!analysis) {
    res.status(404).json({ error: "Analysis not found" });
    return;
  }
  res.json(analysis);
});

router.delete("/analyses/:id", requireAuth, async (req: AuthRequest, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [analysis] = await db
    .delete(analysesTable)
    .where(and(eq(analysesTable.id, id), eq(analysesTable.userId, req.userId!)))
    .returning();

  if (!analysis) {
    res.status(404).json({ error: "Analysis not found" });
    return;
  }

  const filePath = path.join(uploadsDir, path.basename(analysis.imageUrl));
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  res.json({ message: "Analysis deleted" });
});

export default router;
