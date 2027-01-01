import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    getUserStatistics
} from "../services/statistics.service";

export async function getStatistics(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const result = await getUserStatistics(
            res.locals.userId
        );

        res.json(result);

    } catch (error) {

        next(error);

    }
}