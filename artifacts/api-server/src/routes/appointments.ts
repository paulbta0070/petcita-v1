import { Router } from "express";
import { db } from "@workspace/db";
import { appointmentsTable, petsTable, clientsTable, servicesTable } from "@workspace/db";
import { eq, and, gte } from "drizzle-orm";
import {
  CreateAppointmentBody,
  UpdateAppointmentBody,
  UpdateAppointmentParams,
  DeleteAppointmentParams,
  GetAppointmentParams,
  ListAppointmentsQueryParams,
} from "@workspace/api-zod";

const router = Router();

async function enrichAppointment(appt: typeof appointmentsTable.$inferSelect) {
  const [pet] = await db.select().from(petsTable).where(eq(petsTable.id, appt.petId));
  const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, appt.serviceId));
  const client = pet ? (await db.select().from(clientsTable).where(eq(clientsTable.id, pet.clientId)))[0] : null;

  return {
    ...appt,
    petName: pet?.name ?? "",
    clientId: client?.id ?? 0,
    clientName: client?.name ?? "",
    serviceName: service?.name ?? "",
    createdAt: appt.createdAt.toISOString(),
  };
}

router.get("/appointments", async (req, res) => {
  try {
    const query = ListAppointmentsQueryParams.safeParse(req.query);
    const { date, status, petId, clientId } = query.success ? query.data : {};

    let appts = await db.select().from(appointmentsTable).orderBy(appointmentsTable.date);

    if (date) appts = appts.filter(a => a.date === date);
    if (status) appts = appts.filter(a => a.status === status);
    if (petId) appts = appts.filter(a => a.petId === Number(petId));

    const enriched = await Promise.all(appts.map(enrichAppointment));

    if (clientId) {
      res.json(enriched.filter(a => a.clientId === Number(clientId)));
    } else {
      res.json(enriched);
    }
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/appointments/upcoming", async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const appts = await db
      .select()
      .from(appointmentsTable)
      .where(and(gte(appointmentsTable.date, today)))
      .orderBy(appointmentsTable.date);

    const filtered = appts.filter(a => a.date <= nextWeek && a.status !== "cancelado");
    const enriched = await Promise.all(filtered.map(enrichAppointment));
    res.json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/appointments", async (req, res) => {
  try {
    const parsed = CreateAppointmentBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });

    const [appt] = await db.insert(appointmentsTable).values(parsed.data).returning();
    const enriched = await enrichAppointment(appt);
    res.status(201).json(enriched);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/appointments/:id", async (req, res) => {
  try {
    const params = GetAppointmentParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });

    const [appt] = await db.select().from(appointmentsTable).where(eq(appointmentsTable.id, params.data.id));
    if (!appt) return res.status(404).json({ error: "Appointment not found" });

    res.json(await enrichAppointment(appt));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/appointments/:id", async (req, res) => {
  try {
    const params = UpdateAppointmentParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    const parsed = UpdateAppointmentBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });

    const [appt] = await db.update(appointmentsTable).set(parsed.data).where(eq(appointmentsTable.id, params.data.id)).returning();
    if (!appt) return res.status(404).json({ error: "Appointment not found" });

    res.json(await enrichAppointment(appt));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/appointments/:id", async (req, res) => {
  try {
    const params = DeleteAppointmentParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });

    await db.delete(appointmentsTable).where(eq(appointmentsTable.id, params.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
