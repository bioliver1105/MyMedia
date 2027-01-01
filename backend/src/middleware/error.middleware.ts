import type {
    Request,
    Response,
    NextFunction
} from "express";

import { AppError } from "../utils/AppError";

export const errorHandler = (
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
): void => {

    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof AppError) {
        res.status(error.statusCode).json({
            status: "error",
            message: error.message
        });

        return;
    }

    if (
        error instanceof SyntaxError &&
        "status" in error &&
        error.status === 400
    ) {
        res.status(400).json({
            status: "error",
            message: "Invalid JSON request body"
        });

        return;
    }

    console.error(error);

    res.status(500).json({
        status: "error",
        message: "Internal server error"
    });
};
