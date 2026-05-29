import { Router, type IRouter } from "express";
import healthRouter from "./health";
import searchRouter from "./search";
import shopChatRouter from "./shopChat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(searchRouter);
router.use(shopChatRouter);

export default router;
