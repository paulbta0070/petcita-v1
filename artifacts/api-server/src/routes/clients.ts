import { Router } from "express";
import { db } from "@workspace/db";
import { clientsTable } from "@workspace/db";
import { eq, ilike, or } from "drizzle-orm";
import { CreateClientBody, UpdateClientBody, UpdateClientParams, DeleteClientParams, GetClientParams, ListClientsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/clients", async (req, res) => {
  try {
    const query = ListClientsQueryParams.safeParse(req.query);
    const search = query.success ? query.data.search : undefined;

    let clients;
    if (search) {
      clients = await db.select().from(clientsTable).where(
        or(
          ilike(clientsTable.name, `%${search}%`),
          ilike(clientsTable.email, `%${search}%`),
          ilike(clientsTable.phone, `%${search}%`)
        )
      ).orderBy(clientsTable.createdAt);
    } else {
      clients = await db.select().from(clientsTable).orderBy(clientsTable.createdAt);
    }

    res.json(clients.map(c => ({
      ...c,
      createdAt: c.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/clients", async (req, res) => {
  try {
    const parsed = CreateClientBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });

    const [client] = await db.insert(clientsTable).values(parsed.data).returning();
    res.status(201).json({ ...client, createdAt: client.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/clients/:id", async (req, res) => {
  try {
    const params = GetClientParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });

    const [client] = await db.select().from(clientsTable).where(eq(clientsTable.id, params.data.id));
    if (!client) return res.status(404).json({ error: "Client not found" });

    res.json({ ...client, createdAt: client.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/clients/:id", async (req, res) => {
  try {
    const params = UpdateClientParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    const parsed = UpdateClientBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });

    const [client] = await db.update(clientsTable).set(parsed.data).where(eq(clientsTable.id, params.data.id)).returning();
    if (!client) return res.status(404).json({ error: "Client not found" });

    res.json({ ...client, createdAt: client.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/clients/:id", async (req, res) => {
  try {
    const params = DeleteClientParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });

    await db.delete(clientsTable).where(eq(clientsTable.id, params.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
