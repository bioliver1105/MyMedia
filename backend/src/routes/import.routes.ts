import { Router } from "express";

import {
    importTmdb
} from "../controllers/import.controller";

const router = Router();

router.post("/tmdb", importTmdb);

export default router;