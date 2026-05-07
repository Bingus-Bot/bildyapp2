import { Router } from "express";
import {
  createProject,
  updateProject,
  listProjects,
  getProject,
  deleteProject,
  listArchivedProjects,
  restoreProject,
} from "../controllers/project.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.js";
import {
  createProjectSchema,
  updateProjectSchema,
} from "../validators/project.validator.js";

const router = Router();

router.post("/", authMiddleware, validate(createProjectSchema), createProject);
router.get("/archived", authMiddleware, listArchivedProjects);
router.get("/", authMiddleware, listProjects);
router.get("/:id", authMiddleware, getProject);
router.put("/:id", authMiddleware, validate(updateProjectSchema), updateProject);
router.delete("/:id", authMiddleware, deleteProject);
router.patch("/:id/restore", authMiddleware, restoreProject);

export default router;
