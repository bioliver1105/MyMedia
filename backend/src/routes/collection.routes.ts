import { Router } from "express";

import { requireAuth }
    from "../middleware/auth.middleware";

import {
    list,
    details,
    create,
    update,
    remove,
    addItem,
    removeItem
} from "../controllers/collection.controller";

const router = Router();

router.use(requireAuth);

router.get("/", list);

router.post("/", create);

router.get("/:id", details);

router.patch("/:id", update);

router.delete("/:id", remove);

router.post("/:id/items", addItem);

router.delete(
    "/:id/items/:mediaId",
    removeItem
);

export default router;