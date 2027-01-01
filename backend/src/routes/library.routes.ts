import { Router } from "express";

import {
    list,
    details,
    add,
    update,
    remove
} from "../controllers/library.controller";

import {
    requireAuth
} from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);

router.get("/", list);

router.post("/", add);

router.get("/:mediaId", details);

router.patch("/:mediaId", update);

router.delete("/:mediaId", remove);

export default router;