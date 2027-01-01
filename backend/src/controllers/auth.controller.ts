import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    registerUser,
    loginUser,
    getCurrentUser
} from "../services/auth.service";

import { AppError } from "../utils/AppError";

const EMAIL_PATTERN =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const USERNAME_PATTERN =
    /^[a-zA-Z0-9_]{3,50}$/;

export async function register(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const {
            username,
            email,
            password,
            display_name
        } = req.body ?? {};

        if (
            typeof username !== "string" ||
            !USERNAME_PATTERN.test(username.trim())
        ) {

            throw new AppError(
                "Username must contain 3-50 letters, numbers or underscores",
                400
            );

        }

        if (
            typeof email !== "string" ||
            email.trim().length > 255 ||
            !EMAIL_PATTERN.test(email.trim())
        ) {

            throw new AppError(
                "Invalid email address",
                400
            );

        }

        if (
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {

            throw new AppError(
                "Password must contain at least 8 characters and no more than 72 UTF-8 bytes",
                400
            );

        }

        if (
            display_name !== undefined &&
            (
                typeof display_name !== "string" ||
                display_name.trim().length > 100
            )
        ) {

            throw new AppError(
                "Invalid display name",
                400
            );

        }

        const result = await registerUser({
            username,
            email,
            password,
            display_name
        });

        res.status(201).json(result);

    } catch (error) {

        next(error);

    }
}

export async function login(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const { email, password } =
            req.body ?? {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !EMAIL_PATTERN.test(email.trim()) ||
            email.trim().length > 255 ||
            password.length === 0 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {

            throw new AppError(
                "Invalid email or password",
                400
            );

        }

        const result = await loginUser({
            email,
            password
        });

        res.status(200).json(result);

    } catch (error) {

        next(error);

    }
}

export async function me(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const userId =
            res.locals.userId as number;

        const user = await getCurrentUser(
            userId
        );

        res.status(200).json(user);

    } catch (error) {

        next(error);

    }
}