import { Router } from "express";
import { prisma } from "@repo/db";
import { authenticate } from "../../middleware/auth";
import { decryptSecret } from "../../lib/sign-webhook";
import { sendSuccess } from "../../lib/api-response";

const router: Router = Router();

router.get("/:id/secret", authenticate, async (req, res) => {
  const id = req.params.id as string;

  const endpoint = await prisma.endpoint.findUnique({
    where: { id, application: { ownerId: req.userId } },
    include: { application: true },
  });

  if (!endpoint) {
    return res.status(404).json({ error: { message: "Endpoint not found" } });
  }

  const secret = decryptSecret(endpoint.secret);

  return sendSuccess(res, { secret });
});

export default router;
