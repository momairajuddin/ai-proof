import { Router, type IRouter } from "express";
import healthRouter from "./health";
import rolesRouter from "./roles";
import emergingRolesRouter from "./emergingRoles";
import progressRouter from "./progress";

const router: IRouter = Router();

router.use(healthRouter);
router.use(rolesRouter);
router.use(emergingRolesRouter);
router.use(progressRouter);

export default router;
