import { Router } from "express";
import controllersUsers from "../controllers/user.controller.js";
import { protect } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/signup", controllersUsers.signUp);
router.post("/signin", controllersUsers.signIn);
router.post("/refresh", controllersUsers.refresh);
router.post("/signout", protect, controllersUsers.signout);
router.get("/me", protect, controllersUsers.getMe);
router.delete("/me", protect, controllersUsers.deleteMe);

export default router;
