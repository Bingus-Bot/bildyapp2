import { Router } from "express";
import {
  createClient,
  updateClient,
  listClients,
  getClient,
  deleteClient,
  listArchivedClients,
  restoreClient,
} from "../controllers/client.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import {
  createClientSchema,
  updateClientSchema,
} from "../validators/client.validator.js";

const router = Router();

router.post("/", authMiddleware, validate(createClientSchema), createClient);
router.get("/archived", authMiddleware, listArchivedClients);
router.get("/", authMiddleware, listClients);
router.get("/:id", authMiddleware, getClient);
router.put("/:id", authMiddleware, validate(updateClientSchema), updateClient);
router.delete("/:id", authMiddleware, deleteClient);
router.patch("/:id/restore", authMiddleware, restoreClient);

export default router;
