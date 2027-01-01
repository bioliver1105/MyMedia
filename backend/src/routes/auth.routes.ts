import { Router } from "express";
import { rateLimit } from "express-rate-limit";

import {
    register,
    login,
    me
} from "../controllers/auth.controller";

import {
    requireAuth
} from "../middleware/auth.middleware";

const router = Router();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        message:
            "Too many authentication attempts. Please try again later."
    }
});

router.post(
    "/register",
    authLimiter,
    register
);

router.post(
    "/login",
    authLimiter,
    login
);

router.get(
    "/me",
    requireAuth,
    me
);

export default router;