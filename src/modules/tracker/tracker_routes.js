// routes/activity.ts

import { Router } from "express";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const router = Router();

router.post("/", async (req, res) => {
  try {
    const {
      userId,
      activeSeconds,
    } = req.body;

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const existing =
      await prisma.userActivity.findFirst({
        where: {
          userId,
          date: today,
        },
      });

    if (existing) {
      await prisma.userActivity.update({
        where: {
          id: existing.id,
        },
        data: {
          activeSeconds: {
            increment:
              activeSeconds,
          },
        },
      });
    } else {
      await prisma.userActivity.create({
        data: {
          userId,
          date: today,
          activeSeconds,
        },
      });
    }
     console.log(`Activity updated for user ${userId}: ${activeSeconds} seconds`);
    return res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
    });
  }
});

router.get("/:userId", async (req, res) => {
  const { userId } = req.params;

  const data =
    await prisma.userActivity.findMany({
      where: {
        userId,
      },
      orderBy: {
        date: "asc",
      },
    });

  const formatted = data.map(
    (item) => ({
      date: item.date
        .toISOString()
        .split("T")[0],
      hours: Number(
        (
          item.activeSeconds / 3600
        ).toFixed(2)
      ),
    })
  );
  console.log(`Activity data for user ${userId}:`, formatted);
  res.json(formatted);
});

export default router;