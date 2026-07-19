import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import friendsRouter from "./friends";
import battlepassRouter from "./battlepass";
import rankRouter from "./rank";
import shopRouter from "./shop";
import levelsRouter from "./levels";
import sessionsRouter from "./sessions";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(friendsRouter);
router.use(battlepassRouter);
router.use(rankRouter);
router.use(shopRouter);
router.use(levelsRouter);
router.use(sessionsRouter);

export default router;
