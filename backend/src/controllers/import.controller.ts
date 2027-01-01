import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    importTmdbMedia
} from "../services/import.service";

import { AppError } from "../utils/AppError";

export async function importTmdb(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const { type, id } = req.body ?? {};

        if (type !== "movie" && type !== "tv") {

            throw new AppError(
                "Media type must be movie or tv",
                400
            );

        }

        if (
            typeof id !== "number" ||
            !Number.isSafeInteger(id) ||
            id <= 0
        ) {

            throw new AppError(
                "Invalid TMDB media ID",
                400
            );

        }

        const media = await importTmdbMedia(
            type,
            id
        );

        res.status(200).json(media);

    } catch (error) {

        next(error);

    }
}