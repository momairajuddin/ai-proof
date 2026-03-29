import { Router, type IRouter } from "express";
import { db, rolesTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/roles", async (req, res) => {
  try {
    const roles = await db.select().from(rolesTable);
    const mapped = roles.map((r) => ({
      id: r.id,
      name: r.name,
      riskLevel: r.riskLevel,
      explanation: r.explanation,
      transformedRole: r.transformedRole,
      transformedDescription: r.transformedDescription,
      trainingPlan: r.trainingPlan as { beginner: string; intermediate: string; advanced: string },
    }));
    res.json(mapped);
  } catch (err) {
    req.log.error({ err }, "Failed to list roles");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/roles/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid ID" });
      return;
    }
    const [role] = await db.select().from(rolesTable).where(eq(rolesTable.id, id));
    if (!role) {
      res.status(404).json({ error: "Role not found" });
      return;
    }
    res.json({
      id: role.id,
      name: role.name,
      riskLevel: role.riskLevel,
      explanation: role.explanation,
      transformedRole: role.transformedRole,
      transformedDescription: role.transformedDescription,
      trainingPlan: role.trainingPlan as { beginner: string; intermediate: string; advanced: string },
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get role");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
