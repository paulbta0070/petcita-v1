import { Router } from "express";
import { db } from "@workspace/db";
import { paymentsTable, clientsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreatePaymentBody,
  UpdatePaymentBody,
  UpdatePaymentParams,
  ListPaymentsQueryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/payments", async (req, res) => {
  try {
    const query = ListPaymentsQueryParams.safeParse(req.query);
    const { clientId, status } = query.success ? query.data : {};

    const payments = await db
      .select({
        id: paymentsTable.id,
        clientId: paymentsTable.clientId,
        clientName: clientsTable.name,
        appointmentId: paymentsTable.appointmentId,
        amount: paymentsTable.amount,
        status: paymentsTable.status,
        method: paymentsTable.method,
        description: paymentsTable.description,
        createdAt: paymentsTable.createdAt,
      })
      .from(paymentsTable)
      .leftJoin(clientsTable, eq(paymentsTable.clientId, clientsTable.id))
      .orderBy(paymentsTable.createdAt);

    let result = payments.map(p => ({ ...p, clientName: p.clientName ?? "", createdAt: p.createdAt.toISOString() }));
    if (clientId) result = result.filter(p => p.clientId === Number(clientId));
    if (status) result = result.filter(p => p.status === status);

    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/payments", async (req, res) => {
  try {
    const parsed = CreatePaymentBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });

    const [payment] = await db.insert(paymentsTable).values(parsed.data).returning();
    const [client] = await db.select().from(clientsTable).where(eq(clientsTable.id, payment.clientId));

    res.status(201).json({
      ...payment,
      clientName: client?.name ?? "",
      createdAt: payment.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/payments/:id", async (req, res) => {
  try {
    const params = UpdatePaymentParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    const parsed = UpdatePaymentBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });

    const [payment] = await db.update(paymentsTable).set(parsed.data).where(eq(paymentsTable.id, params.data.id)).returning();
    if (!payment) return res.status(404).json({ error: "Payment not found" });

    const [client] = await db.select().from(clientsTable).where(eq(clientsTable.id, payment.clientId));
    res.json({
      ...payment,
      clientName: client?.name ?? "",
      createdAt: payment.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
