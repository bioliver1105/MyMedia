import { Router } from "express";

import {
    requireAuth
} from "../middleware/auth.middleware";

import {
    profile,
    update,
    password
} from "../controllers/account.controller";

const router = Router();

router.use(requireAuth);

router.get("/", profile);

router.patch("/", update);

router.patch("/password", password);

export default router;