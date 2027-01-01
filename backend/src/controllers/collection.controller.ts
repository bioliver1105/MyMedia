import type {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../utils/AppError";

import * as collectionService
    from "../services/collection.service";

import type {
    UpdateCollectionInput
} from "../types/collection.types";

function parseId(
    value: unknown,
    label: string
): number {

    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {
        throw new AppError(
            `Invalid ${label}`,
            400
        );
    }

    if (
        typeof value === "string" &&
        !/^\d+$/.test(value)
    ) {
        throw new AppError(
            `Invalid ${label}`,
            400
        );
    }

    const id = Number(value);

    if (
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        throw new AppError(
            `Invalid ${label}`,
            400
        );
    }

    return id;
}

function parseName(
    value: unknown
): string {

    if (
        typeof value !== "string" ||
        value.trim().length === 0 ||
        value.trim().length > 100
    ) {
        throw new AppError(
            "Collection name must contain 1 to 100 characters",
            400
        );
    }

    return value.trim();
}

function parseDescription(
    value: unknown
): string | null {

    if (
        value === null ||
        value === undefined
    ) {
        return null;
    }

    if (
        typeof value !== "string" ||
        value.length > 2000
    ) {
        throw new AppError(
            "Description must not exceed 2000 characters",
            400
        );
    }

    return value.trim() || null;
}

export async function list(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const result =
            await collectionService.getCollections(
                res.locals.userId
            );

        res.json(result);

    } catch (error) {

        next(error);

    }
}

export async function details(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const collectionId = parseId(
            req.params.id,
            "collection ID"
        );

        const result =
            await collectionService.getCollectionDetails(
                res.locals.userId,
                collectionId
            );

        res.json(result);

    } catch (error) {

        next(error);

    }
}

export async function create(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const name = parseName(
            req.body?.name
        );

        const description = parseDescription(
            req.body?.description
        );

        const result =
            await collectionService.createCollection(
                res.locals.userId,
                {
                    name,
                    description
                }
            );

        res.status(201).json(result);

    } catch (error) {

        next(error);

    }
}

export async function update(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const collectionId = parseId(
            req.params.id,
            "collection ID"
        );

        const input: UpdateCollectionInput = {};

        if (req.body?.name !== undefined) {

            input.name = parseName(
                req.body.name
            );

        }

        if (req.body?.description !== undefined) {

            input.description = parseDescription(
                req.body.description
            );

        }

        const result =
            await collectionService.updateCollection(
                res.locals.userId,
                collectionId,
                input
            );

        res.json(result);

    } catch (error) {

        next(error);

    }
}

export async function remove(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const collectionId = parseId(
            req.params.id,
            "collection ID"
        );

        await collectionService.deleteCollection(
            res.locals.userId,
            collectionId
        );

        res.status(204).send();

    } catch (error) {

        next(error);

    }
}

export async function addItem(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const collectionId = parseId(
            req.params.id,
            "collection ID"
        );

        const mediaId = parseId(
            req.body?.media_id,
            "media ID"
        );

        const result =
            await collectionService.addCollectionItem(
                res.locals.userId,
                collectionId,
                mediaId
            );

        res.json(result);

    } catch (error) {

        next(error);

    }
}

export async function removeItem(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const collectionId = parseId(
            req.params.id,
            "collection ID"
        );

        const mediaId = parseId(
            req.params.mediaId,
            "media ID"
        );

        await collectionService.removeCollectionItem(
            res.locals.userId,
            collectionId,
            mediaId
        );

        res.status(204).send();

    } catch (error) {

        next(error);

    }
}