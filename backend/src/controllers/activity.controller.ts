import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    getActivityHistory
} from "../services/activity.service";

import { AppError } from "../utils/AppError";

import {
    ACTIVITY_TYPES
} from "../types/activity.types";

import type {
    ActivityType,
    ActivityQueryOptions
} from "../types/activity.types";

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

        const options: ActivityQueryOptions = {
            page: parsePositiveInteger(
                req.query.page,
                1,
                100000
            ),

            limit: parsePositiveInteger(
                req.query.limit,
                20,
                100
            )
        };

        const { type, search } = req.query;

        if (type !== undefined) {

            if (
                typeof type !== "string" ||
                !ACTIVITY_TYPES.includes(
                    type as ActivityType
                )
            ) {
                throw new AppError(
                    "Invalid activity type",
                    400
                );
            }

            options.type = type as ActivityType;
        }

        if (search !== undefined) {

            if (
                typeof search !== "string" ||
                search.length > 200
            ) {
                throw new AppError(
                    "Invalid search query",
                    400
                );
            }

            options.search = search.trim();
        }

        const result = await getActivityHistory(
            userId,
            options
        );

        res.json(result);

    } catch (error) {

        next(error);
    }
}