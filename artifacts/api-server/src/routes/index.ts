import { Router, type IRouter } from "express";
import { sessionMiddleware } from "../lib/session";
import healthRouter from "./health";
import authRouter from "./auth";
import streamsRouter from "./streams";
import audioRouter from "./audio";
import queueRouter from "./queue";
import playbackRouter from "./playback";
import chatsRouter from "./chats";
import dashboardRouter from "./dashboard";
import activityRouter from "./activity";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(sessionMiddleware);
router.use(healthRouter);
router.use(authRouter);
router.use(streamsRouter);
router.use(audioRouter);
router.use(queueRouter);
router.use(playbackRouter);
router.use(chatsRouter);
router.use(dashboardRouter);
router.use(activityRouter);
router.use(settingsRouter);

export default router;
