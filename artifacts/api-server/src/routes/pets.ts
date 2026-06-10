import { Router } from "express";
import { db } from "@workspace/db";
import { petsTable, clientsTable } from "@workspace/db";
import { eq, ilike, or, and } from "drizzle-orm";
import { CreatePetBody, UpdatePetBody, UpdatePetParams, DeletePetParams, GetPetParams, ListPetsQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/pets", async (req, res) => {
  try {
    const query = ListPetsQueryParams.safeParse(req.query);
    const { search, clientId } = query.success ? query.data : { search: undefined, clientId: undefined };

    const pets = await db
      .select({
        id: petsTable.id,
        name: petsTable.name,
        species: petsTable.species,
        breed: petsTable.breed,
        age: petsTable.age,
        weight: petsTable.weight,
        color: petsTable.color,
        notes: petsTable.notes,
        clientId: petsTable.clientId,
        clientName: clientsTable.name,
        createdAt: petsTable.createdAt,
      })
      .from(petsTable)
      .leftJoin(clientsTable, eq(petsTable.clientId, clientsTable.id))
      .where(
        and(
          clientId ? eq(petsTable.clientId, Number(clientId)) : undefined,
          search ? or(ilike(petsTable.name, `%${search}%`), ilike(petsTable.species, `%${search}%`)) : undefined
        )
      )
      .orderBy(petsTable.createdAt);

    res.json(pets.map(p => ({ ...p, clientName: p.clientName ?? "", createdAt: p.createdAt.toISOString() })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/pets", async (req, res) => {
  try {
    const parsed = CreatePetBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });

    const [pet] = await db.insert(petsTable).values(parsed.data).returning();
    const [client] = await db.select().from(clientsTable).where(eq(clientsTable.id, pet.clientId));

    res.status(201).json({
      ...pet,
      clientName: client?.name ?? "",
      createdAt: pet.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/pets/:id", async (req, res) => {
  try {
    const params = GetPetParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });

    const [pet] = await db
      .select({
        id: petsTable.id,
        name: petsTable.name,
        species: petsTable.species,
        breed: petsTable.breed,
        age: petsTable.age,
        weight: petsTable.weight,
        color: petsTable.color,
        notes: petsTable.notes,
        clientId: petsTable.clientId,
        clientName: clientsTable.name,
        createdAt: petsTable.createdAt,
      })
      .from(petsTable)
      .leftJoin(clientsTable, eq(petsTable.clientId, clientsTable.id))
      .where(eq(petsTable.id, params.data.id));

    if (!pet) return res.status(404).json({ error: "Pet not found" });

    res.json({ ...pet, clientName: pet.clientName ?? "", createdAt: pet.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/pets/:id", async (req, res) => {
  try {
    const params = UpdatePetParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });
    const parsed = UpdatePetBody.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid input", details: parsed.error.issues });

    const [pet] = await db.update(petsTable).set(parsed.data).where(eq(petsTable.id, params.data.id)).returning();
    if (!pet) return res.status(404).json({ error: "Pet not found" });

    const [client] = await db.select().from(clientsTable).where(eq(clientsTable.id, pet.clientId));
    res.json({ ...pet, clientName: client?.name ?? "", createdAt: pet.createdAt.toISOString() });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/pets/:id", async (req, res) => {
  try {
    const params = DeletePetParams.safeParse({ id: Number(req.params.id) });
    if (!params.success) return res.status(400).json({ error: "Invalid id" });

    await db.delete(petsTable).where(eq(petsTable.id, params.data.id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
