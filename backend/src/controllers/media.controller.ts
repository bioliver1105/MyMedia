import type {
    Request,
    Response,
    NextFunction
} from "express";

import * as mediaService from "../services/media.service";

import type {
    UpdateMediaInput
} from "../types/media.types";

import { AppError } from "../utils/AppError";

import {
    isValidMediaId,
    isValidTitle,
    isMediaType,
    isMediaSort,
    isSortOrder,
    isValidDescription,
    isValidReleaseDate
} from "../utils/validation";

export const getAllMedia = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {
            type,
            search,
            sort = "id",
            order = "asc",
            page = "1",
            limit = "10"
        } = req.query;

        if (!isMediaSort(sort)) {
            throw new AppError("Invalid sorting column", 400);
        }

        if (!isSortOrder(order)) {
            throw new AppError("Invalid sorting order", 400);
        }

        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            typeof page !== "string" ||
            typeof limit !== "string" ||
            !Number.isSafeInteger(pageNumber) ||
            !Number.isSafeInteger(limitNumber) ||
            pageNumber < 1 ||
            limitNumber < 1 ||
            limitNumber > 100
        ) {
            throw new AppError(
                "Invalid pagination parameters", 400
            );
        }

        const offset = (pageNumber - 1) * limitNumber;

        if (!Number.isSafeInteger(offset)) {
            throw new AppError(
                "Invalid pagination offset", 400
            );
        }

        if (
            type !== undefined &&
            !isMediaType(type)
        ) {
            throw new AppError("Invalid media type", 400);
        }

        if (
            search !== undefined &&
            typeof search !== "string"
        ) {
            throw new AppError(
                "Invalid search parameter", 400
            );
        }

        const media = await mediaService.getAllMedia({
            type,
            search,
            sort,
            order,
            limit: limitNumber,
            offset
        });

        res.status(200).json(media);

    } catch (error) {
        next(error);
    }
};

export const getMediaById = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!isValidMediaId(id)) {
            throw new AppError("Invalid media ID", 400);
        }

        const media = await mediaService.getMediaById(id);

        if (!media) {
            throw new AppError("Media item not found", 404);
        }

        res.status(200).json(media);

    } catch (error) {
        next(error);
    }
};

export const createMedia = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const {
            title,
            media_type,
            description,
            release_date
        } = req.body ?? {};

        if (!isValidTitle(title)) {
            throw new AppError("Invalid media title", 400);
        }

        if (!isMediaType(media_type)) {
            throw new AppError("Invalid media type", 400);
        }

        if (
            description !== undefined &&
            !isValidDescription(description)
        ) {
            throw new AppError("Invalid description", 400);
        }

        if (
            release_date != null &&
            !isValidReleaseDate(release_date)
        ) {
            throw new AppError("Invalid release date", 400);
        }

        const media = await mediaService.createMedia({
            title: title.trim(),
            media_type,
            description: description ?? null,
            release_date: release_date ?? null
        });

        res.status(201).json(media);

    } catch (error) {
        next(error);
    }
};

export const updateMedia = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!isValidMediaId(id)) {
            throw new AppError("Invalid media ID", 400);
        }

        const {
            title,
            media_type,
            description,
            release_date
        } = req.body ?? {};

        const data: UpdateMediaInput = {};

        if (title !== undefined) {
            if (!isValidTitle(title)) {
                throw new AppError(
                    "Invalid media title", 400
                );
            }

            data.title = title.trim();
        }

        if (media_type !== undefined) {
            if (!isMediaType(media_type)) {
                throw new AppError(
                    "Invalid media type", 400
                );
            }

            data.media_type = media_type;
        }

        if (description !== undefined) {
            if (!isValidDescription(description)) {
                throw new AppError(
                    "Invalid description", 400
                );
            }

            data.description = description;
        }

        if (release_date !== undefined) {
            if (
                release_date !== null &&
                !isValidReleaseDate(release_date)
            ) {
                throw new AppError(
                    "Invalid release date", 400
                );
            }

            data.release_date = release_date;
        }

        if (Object.keys(data).length === 0) {
            throw new AppError("No fields to update", 400);
        }

        const media = await mediaService.updateMedia(
            id,
            data
        );

        if (!media) {
            throw new AppError("Media item not found", 404);
        }

        res.status(200).json(media);

    } catch (error) {
        next(error);
    }
};

export const deleteMedia = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const id = Number(req.params.id);

        if (!isValidMediaId(id)) {
            throw new AppError("Invalid media ID", 400);
        }

        const media = await mediaService.deleteMedia(id);

        if (!media) {
            throw new AppError("Media item not found", 404);
        }

        res.status(200).json({
            message: "Media item deleted successfully",
            media
        });

    } catch (error) {
        next(error);
    }
};
