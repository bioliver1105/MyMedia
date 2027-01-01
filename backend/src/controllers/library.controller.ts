import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    getLibrary,
    getLibraryItem,
    addToLibrary,
    updateLibraryItem,
    removeFromLibrary
} from "../services/library.service";

import { AppError } from "../utils/AppError";

import type {
    LibraryStatus,
    LibraryQueryOptions,
    UpdateLibraryInput
} from "../types/library.types";

const VALID_STATUSES = [
    "planned",
    "in_progress",
    "completed",
    "on_hold",
    "dropped"
] as const;

const VALID_TYPES = [
    "movie",
    "tv",
    "book",
    "music",
    "game"
];

const VALID_SORTS = [
    "added_at",
    "title",
    "rating",
    "release_date"
] as const;

function isValidStatus(
    value: unknown
): value is LibraryStatus {

    return typeof value === "string" &&
        VALID_STATUSES.includes(
            value as LibraryStatus
        );
}

function parseMediaId(value: unknown): number {

    if (
        typeof value !== "string" &&
        typeof value !== "number"
    ) {
        throw new AppError("Invalid media ID", 400);
    }

    if (!/^\d+$/.test(String(value))) {
        throw new AppError("Invalid media ID", 400);
    }

    const id = Number(value);

    if (
        !Number.isSafeInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        throw new AppError("Invalid media ID", 400);
    }

    return id;
}

function parsePositiveInteger(
    value: unknown,
    defaultValue: number,
    max: number
): number {

    if (value === undefined) {
        return defaultValue;
    }

    if (
        typeof value !== "string" ||
        !/^\d+$/.test(value)
    ) {
        throw new AppError(
            "Invalid pagination parameter",
            400
        );
    }

    const number = Number(value);

    if (
        !Number.isSafeInteger(number) ||
        number < 1 ||
        number > max
    ) {
        throw new AppError(
            "Invalid pagination parameter",
            400
        );
    }

    return number;
}

export async function list(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const userId =
            res.locals.userId as number;

        const {
            status,
            type,
            search,
            favourite,
            sort,
            order
        } = req.query;

        const options: LibraryQueryOptions = {
            page: parsePositiveInteger(
                req.query.page, 1, 100000
            ),
            limit: parsePositiveInteger(
                req.query.limit, 20, 100
            )
        };

        if (status !== undefined) {

            if (!isValidStatus(status)) {
                throw new AppError(
                    "Invalid library status", 400
                );
            }

            options.status = status;
        }

        if (type !== undefined) {

            if (
                typeof type !== "string" ||
                !VALID_TYPES.includes(type)
            ) {
                throw new AppError(
                    "Invalid media type", 400
                );
            }

            options.type = type;
        }

        if (search !== undefined) {

            if (
                typeof search !== "string" ||
                search.length > 200
            ) {
                throw new AppError(
                    "Invalid search query", 400
                );
            }

            options.search = search.trim();
        }

        if (favourite !== undefined) {

            if (
                favourite !== "true" &&
                favourite !== "false"
            ) {
                throw new AppError(
                    "Invalid favourite filter", 400
                );
            }

            options.favourite =
                favourite === "true";
        }

        if (sort !== undefined) {

            if (
                typeof sort !== "string" ||
                !VALID_SORTS.includes(
                    sort as typeof VALID_SORTS[number]
                )
            ) {
                throw new AppError(
                    "Invalid sort field", 400
                );
            }

            options.sort =
                sort as typeof VALID_SORTS[number];
        }

        if (order !== undefined) {

            if (
                order !== "asc" &&
                order !== "desc"
            ) {
                throw new AppError(
                    "Invalid sort order", 400
                );
            }

            options.order = order;
        }

        const result = await getLibrary(
            userId,
            options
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

        const userId =
            res.locals.userId as number;

        const mediaId =
            parseMediaId(req.params.mediaId);

        const result = await getLibraryItem(
            userId,
            mediaId
        );

        res.json(result);

    } catch (error) {
        next(error);
    }
}

export async function add(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const userId =
            res.locals.userId as number;

        const mediaId =
            parseMediaId(req.body?.media_id);

        const result = await addToLibrary(
            userId,
            mediaId
        );

        res.status(200).json(result);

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

        const userId =
            res.locals.userId as number;

        const mediaId =
            parseMediaId(req.params.mediaId);

        const {
            status,
            is_favourite,
            rating,
            notes
        } = req.body ?? {};

        const input: UpdateLibraryInput = {};

        if (status !== undefined) {

            if (!isValidStatus(status)) {
                throw new AppError(
                    "Invalid library status", 400
                );
            }

            input.status = status;
        }

        if (is_favourite !== undefined) {

            if (
                typeof is_favourite !== "boolean"
            ) {
                throw new AppError(
                    "Favourite must be a boolean", 400
                );
            }

            input.is_favourite = is_favourite;
        }

        if (rating !== undefined) {

            if (
                rating !== null &&
                (
                    typeof rating !== "number" ||
                    !Number.isInteger(rating) ||
                    rating < 1 ||
                    rating > 10
                )
            ) {
                throw new AppError(
                    "Rating must be an integer between 1 and 10",
                    400
                );
            }

            input.rating = rating;
        }

        if (notes !== undefined) {

            if (
                notes !== null &&
                (
                    typeof notes !== "string" ||
                    notes.length > 5000
                )
            ) {
                throw new AppError(
                    "Notes must not exceed 5000 characters",
                    400
                );
            }

            input.notes =
                notes === null
                    ? null
                    : notes.trim() || null;
        }

        const result = await updateLibraryItem(
            userId,
            mediaId,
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

        const userId =
            res.locals.userId as number;

        const mediaId =
            parseMediaId(req.params.mediaId);

        await removeFromLibrary(
            userId,
            mediaId
        );

        res.status(204).send();

    } catch (error) {
        next(error);
    }
}