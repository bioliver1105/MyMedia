import { Router } from "express";

import {
    search,
    popular,
    details
} from "../controllers/tmdb.controller";

const router = Router();

router.get("/search", search);

router.get("/popular", popular);

router.get("/:type/:id", details);

export default router;