import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import analysisRouter from "./analysis";
import journalRouter from "./journal";
import statisticsRouter from "./statistics";
import watchlistRouter from "./watchlist";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(analysisRouter);
router.use(journalRouter);
router.use(statisticsRouter);
router.use(watchlistRouter);

export default router;
