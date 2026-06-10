import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import clientsRouter from "./clients";
import petsRouter from "./pets";
import servicesRouter from "./services";
import appointmentsRouter from "./appointments";
import emergenciesRouter from "./emergencies";
import inventoryRouter from "./inventory";
import reviewsRouter from "./reviews";
import paymentsRouter from "./payments";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(dashboardRouter);
router.use(clientsRouter);
router.use(petsRouter);
router.use(servicesRouter);
router.use(appointmentsRouter);
router.use(emergenciesRouter);
router.use(inventoryRouter);
router.use(reviewsRouter);
router.use(paymentsRouter);

export default router;
