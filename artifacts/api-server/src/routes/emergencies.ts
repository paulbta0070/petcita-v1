import { Router } from "express";
import { db } from "@workspace/db";
import { emergenciesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateEmergencyBody,
  UpdateEmergencyBody,
  UpdateEmergencyParams,
  GetEmergencyParams,
  ListEmergenciesQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/emergencies", async (req, res) => {
  try {
    const query = ListEmergenciesQueryParams.safeParse(req.query);
    const { status } = query.success ? query.data : {};

    let emergencies = await db.select().from(emergenciesTable).orderBy(emergenciesTable.createdAt);
    if (status) emergencies = emergencies.filter(e => e.status === status);

    res.json(emergencies.map(e => ({ ...e, createdAt: e.createdAt.toISOString() })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/emergencies", async (req, res) => {
  try {
    const parsed = CreateEmergencyBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });

    const [emergency] = await db.insert(emergenciesTable).values(parsed.data).returning();
    res.status(201).json({ ...emergency, createdAt: emergency.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/emergencies/:id", async (req, res) => {
  try {
    const params = GetEmergencyParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });

    const [emergency] = await db.select().from(emergenciesTable).where(eq(emergenciesTable.id, params.data.id));
    if (!emergency) return res.status(404).json({ error: "Emergency not found" });

    res.json({ ...emergency, createdAt: emergency.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/emergencies/:id", async (req, res) => {
  try {
    const params = UpdateEmergencyParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    const parsed = UpdateEmergencyBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });

    const [emergency] = await db.update(emergenciesTable).set(parsed.data).where(eq(emergenciesTable.id, params.data.id)).returning();
    if (!emergency) return res.status(404).json({ error: "Emergency not found" });

    res.json({ ...emergency, createdAt: emergency.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
