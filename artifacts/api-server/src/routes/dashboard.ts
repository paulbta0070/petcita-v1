import { Router } from "express";
import { db } from "@workspace/db";
import {
  clientsTable,
  petsTable,
  appointmentsTable,
  emergenciesTable,
  inventoryTable,
  reviewsTable,
  paymentsTable,
} from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/dashboard/stats", async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const thisMonth = today.substring(0, 7);

    const [clientCount] = await db.select({ count: sql<number>`count(*)` }).from(clientsTable);
    const [petCount] = await db.select({ count: sql<number>`count(*)` }).from(petsTable);
    const allAppointments = await db.select().from(appointmentsTable);
    const allEmergencies = await db.select().from(emergenciesTable);
    const allInventory = await db.select().from(inventoryTable);
    const allReviews = await db.select().from(reviewsTable);
    const allPayments = await db.select().from(paymentsTable);

    const appointmentsToday = allAppointments.filter(a => a.date === today).length;
    const appointmentsPending = allAppointments.filter(a => a.status === "pendiente").length;
    const appointmentsThisMonth = allAppointments.filter(a => a.date.startsWith(thisMonth)).length;
    const emergenciesOpen = allEmergencies.filter(e => e.status === "abierto" || e.status === "en_tratamiento").length;
    const lowStockItems = allInventory.filter(i => i.quantity <= i.minQuantity).length;

    const paidPayments = allPayments.filter(p => p.status === "pagado");
    const revenue = paidPayments.reduce((sum, p) => sum + p.amount, 0);

    const avgRating = allReviews.length > 0
      ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
      : 0;

    res.json({
      totalClients: Number(clientCount.count),
      totalPets: Number(petCount.count),
      appointmentsToday,
      appointmentsPending,
      appointmentsThisMonth,
      revenue,
      emergenciesOpen,
      lowStockItems,
      averageRating: Math.round(avgRating * 10) / 10,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/dashboard/activity", async (req, res) => {
  try {
    const activities: Array<{ id: number; type: string; description: string; createdAt: string }> = [];

    const recentAppointments = await db.select().from(appointmentsTable).orderBy(sql`created_at desc`).limit(5);
    const recentEmergencies = await db.select().from(emergenciesTable).orderBy(sql`created_at desc`).limit(3);
    const recentClients = await db.select().from(clientsTable).orderBy(sql`created_at desc`).limit(3);
    const recentPets = await db.select().from(petsTable).orderBy(sql`created_at desc`).limit(3);

    for (const a of recentAppointments) {
      activities.push({
        id: a.id,
        type: "cita",
        description: `Nueva cita programada para el ${a.date} a las ${a.time}`,
        createdAt: a.createdAt.toISOString(),
      });
    }

    for (const e of recentEmergencies) {
      activities.push({
        id: e.id + 1000,
        type: "urgencia",
        description: `Urgencia registrada: ${e.description.substring(0, 60)}`,
        createdAt: e.createdAt.toISOString(),
      });
    }

    for (const c of recentClients) {
      activities.push({
        id: c.id + 2000,
        type: "cliente",
        description: `Nuevo cliente registrado: ${c.name}`,
        createdAt: c.createdAt.toISOString(),
      });
    }

    for (const p of recentPets) {
      activities.push({
        id: p.id + 3000,
        type: "mascota",
        description: `Nueva mascota registrada: ${p.name} (${p.species})`,
        createdAt: p.createdAt.toISOString(),
      });
    }

    activities.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    res.json(activities.slice(0, 10));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
