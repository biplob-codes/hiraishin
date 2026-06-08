import { Router } from "express";
import { createApplicationSchema } from "../../schema/application";
import { authenticate } from "../../middleware/auth";
import { prisma } from "@repo/db";
import { createEndpointSchema } from "../../schema/endpoint";
const router: Router = Router();
router.post("/", authenticate, async (req, res) => {
  try {
    const result = createApplicationSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({ error: result.error.flatten() });
    }
    await prisma.application.create({
      data: {
        name: result.data.name,
        ownerId: req.userId,
      },
    });

    res.status(201).json({ message: "Application created successfully" });
  } catch (error) {
    console.error("Error creating application:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
router.post("/:appId/endpoints", authenticate, async (req, res) => {
  try {
    const appId = req.params["appId"];
    const result = createEndpointSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation Failed",
        error: result.error.flatten().fieldErrors,
      });
    }
    await prisma.endpoint.create({
      data: {
        url: result.data.url,
        description: result.data.description,
        applicationId: appId,
      },
    });

    res.status(201).json({ message: "Endpoint created successfully" });
  } catch (error) {
    console.error("Error creating endpoint:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});
export default router;
