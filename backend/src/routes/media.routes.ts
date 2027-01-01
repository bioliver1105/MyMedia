
import { Router } from "express";

import {
    getAllMedia,
    getMediaById,
    createMedia,
    updateMedia,
    deleteMedia
} from "../controllers/media.controller";

const router = Router();

router.get("/", getAllMedia);
router.get("/:id", getMediaById);
router.post("/", createMedia);
router.patch("/:id", updateMedia);
router.delete("/:id", deleteMedia);

export default router;
