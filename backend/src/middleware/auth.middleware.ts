import type {
    Request,
    Response,
    NextFunction
} from "express";

import { verifyToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

export function requireAuth(
    req: Request,
    res: Response,
    next: NextFunction
) {

    const authorization =
        req.headers.authorization;

    if (
        !authorization ||
        !authorization.startsWith("Bearer ")
    ) {

        return next(
            new AppError(
                "Authentication required",
                401
            )
        );

    }

    const token = authorization
        .slice(7)
        .trim();

    try {

        const userId = verifyToken(token);

        res.locals.userId = userId;

        next();

    } catch {

        next(
            new AppError(
                "Invalid or expired token",
                401
            )
        );

    }
}