import { Router } from "express";
import {
  createDeliveryNote,
  listDeliveryNotes,
  getDeliveryNote,
  downloadDeliveryNotePdf,
  signDeliveryNote,
  deleteDeliveryNote,
} from "../controllers/deliverynote.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import {
  createDeliveryNoteSchema,
  signDeliveryNoteSchema,
} from "../validators/deliverynote.validator.js";

const router = Router();

router.post("/", authMiddleware, validate(createDeliveryNoteSchema), createDeliveryNote);
router.get("/", authMiddleware, listDeliveryNotes);
router.get("/pdf/:id", authMiddleware, downloadDeliveryNotePdf);
router.get("/:id", authMiddleware, getDeliveryNote);
router.patch("/:id/sign", authMiddleware, validate(signDeliveryNoteSchema), signDeliveryNote);
router.delete("/:id", authMiddleware, deleteDeliveryNote);

export default router;
