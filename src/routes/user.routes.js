import { Router } from "express";
import {
  register,
  validateAccount,
  login,
  completeRegister,
  assignCompany,
  getMe,
  refreshToken,
  logout,
  uploadLogo,
  deleteMe,
  changePassword,
  inviteUser,
} from "../controllers/user.controller.js";
import { validate } from "../middleware/validate.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { roleMiddleware } from "../middleware/role.middleware.js";
import { upload } from "../middleware/upload.js";
import {
  registerSchema,
  validationSchema,
  loginSchema,
  completeRegisterSchema,
  assignCompanySchema,
  refreshTokenSchema,
  changePasswordSchema,
  inviteUserSchema,
} from "../validators/user.validator.js";

const router = Router();

router.post("/register", validate(registerSchema), register);
router.put("/validation", authMiddleware, validate(validationSchema), validateAccount);
router.post("/login", validate(loginSchema), login);
router.put("/register", authMiddleware, validate(completeRegisterSchema), completeRegister);
router.patch("/company", authMiddleware, validate(assignCompanySchema), assignCompany);
router.get("/", authMiddleware, getMe);
router.post("/refresh", validate(refreshTokenSchema), refreshToken);
router.post("/logout", authMiddleware, logout);
router.patch("/logo", authMiddleware, upload.single("logo"), uploadLogo);
router.delete("/", authMiddleware, deleteMe);
router.put("/password", authMiddleware, validate(changePasswordSchema), changePassword);
router.post("/invite", authMiddleware, roleMiddleware("admin"), validate(inviteUserSchema), inviteUser);

export default router;