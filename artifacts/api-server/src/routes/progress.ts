import { Router, type IRouter } from "express";
import { db, userProgressTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

router.get("/progress", async (req, res) => {
  try {
    const deviceId = req.query.deviceId as string;
    if (!deviceId) {
      res.status(400).json({ error: "deviceId query parameter is required" });
      return;
    }
    const [progress] = await db
      .select()
      .from(userProgressTable)
      .where(eq(userProgressTable.deviceId, deviceId));
    if (!progress) {
      const [created] = await db
        .insert(userProgressTable)
        .values({
          deviceId,
          experienceLevel: "Beginner",
          completedItems: [],
        })
        .returning();
      res.json({
        id: created.id,
        deviceId: created.deviceId,
        selectedRoleId: created.selectedRoleId,
        experienceLevel: created.experienceLevel,
        completedItems: created.completedItems as string[],
        updatedAt: created.updatedAt.toISOString(),
      });
      return;
    }
    res.json({
      id: progress.id,
      deviceId: progress.deviceId,
      selectedRoleId: progress.selectedRoleId,
      experienceLevel: progress.experienceLevel,
      completedItems: progress.completedItems as string[],
      updatedAt: progress.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get progress");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/progress", async (req, res) => {
  try {
    const { deviceId, selectedRoleId, experienceLevel, completedItems } = req.body;
    if (!deviceId) {
      res.status(400).json({ error: "deviceId is required" });
      return;
    }

    const [existing] = await db
      .select()
      .from(userProgressTable)
      .where(eq(userProgressTable.deviceId, deviceId));

    if (existing) {
      const [updated] = await db
        .update(userProgressTable)
        .set({
          selectedRoleId: selectedRoleId ?? null,
          experienceLevel: experienceLevel || "Beginner",
          completedItems: completedItems || [],
          updatedAt: new Date(),
        })
        .where(eq(userProgressTable.deviceId, deviceId))
        .returning();
      res.json({
        id: updated.id,
        deviceId: updated.deviceId,
        selectedRoleId: updated.selectedRoleId,
        experienceLevel: updated.experienceLevel,
        completedItems: updated.completedItems as string[],
        updatedAt: updated.updatedAt.toISOString(),
      });
    } else {
      const [created] = await db
        .insert(userProgressTable)
        .values({
          deviceId,
          selectedRoleId: selectedRoleId ?? null,
          experienceLevel: experienceLevel || "Beginner",
          completedItems: completedItems || [],
        })
        .returning();
      res.json({
        id: created.id,
        deviceId: created.deviceId,
        selectedRoleId: created.selectedRoleId,
        experienceLevel: created.experienceLevel,
        completedItems: created.completedItems as string[],
        updatedAt: created.updatedAt.toISOString(),
      });
    }
  } catch (err) {
    req.log.error({ err }, "Failed to save progress");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
