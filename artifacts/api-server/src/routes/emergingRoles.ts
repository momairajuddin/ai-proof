import { Router, type IRouter } from "express";
import { db, emergingRolesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/emerging-roles", async (req, res) => {
  try {
    const roles = await db.select().from(emergingRolesTable);
    const mapped = roles.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      skills: r.skills as string[],
      trainingPlan: r.trainingPlan as { beginner: string; intermediate: string; advanced: string },
    }));
    res.json(mapped);
  } catch (err) {
    req.log.error({ err }, "Failed to list emerging roles");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/emerging-roles/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }
    const [role] = await db.select().from(emergingRolesTable).where(eq(emergingRolesTable.id, id));
    if (!role) {
      res.status(404).json({ error: "Emerging role not found" });
      return;
    }
    res.json({
      id: role.id,
      name: role.name,
      description: role.description,
      skills: role.skills as string[],
      trainingPlan: role.trainingPlan as { beginner: string; intermediate: string; advanced: string },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get emerging role");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
