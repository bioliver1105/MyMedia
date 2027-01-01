import type {
    Request,
    Response,
    NextFunction
} from "express";

import {
    getProfile,
    updateProfile,
    changePassword
} from "../services/account.service";

import { AppError } from "../utils/AppError";

export async function profile(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const userId =
            res.locals.userId as number;

        const result = await getProfile(userId);

        res.json(result);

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

        const {
            display_name,
            avatar_url
        } = req.body ?? {};

        if (
            display_name !== null &&
            (
                typeof display_name !== "string" ||
                display_name.trim().length > 100
            )
        ) {
            throw new AppError(
                "Display name must not exceed 100 characters",
                400
            );
        }

        if (
            avatar_url !== null &&
            (
                typeof avatar_url !== "string" ||
                avatar_url.length > 2048
            )
        ) {
            throw new AppError(
                "Invalid avatar URL",
                400
            );
        }

        const avatar =
            typeof avatar_url === "string"
                ? avatar_url.trim() || null
                : null;

        if (avatar) {

            try {

                const url = new URL(avatar);

                if (
                    url.protocol !== "https:" ||
                    url.username ||
                    url.password
                ) {
                    throw new Error("Invalid URL");
                }

            } catch {

                throw new AppError(
                    "Avatar must be a valid HTTPS URL",
                    400
                );

            }
        }

        const result = await updateProfile(
            userId,
            {
                display_name:
                    typeof display_name === "string"
                        ? display_name.trim() || null
                        : null,

                avatar_url: avatar
            }
        );

        res.json(result);

    } catch (error) {
        next(error);
    }
}

export async function password(
    req: Request,
    res: Response,
    next: NextFunction
) {

    try {

        const userId =
            res.locals.userId as number;

        const {
            current_password,
            new_password
        } = req.body ?? {};

        if (
            typeof current_password !== "string" ||
            current_password.length === 0 ||
            Buffer.byteLength(current_password, "utf8") > 72
        ) {
            throw new AppError(
                "Invalid current password",
                400
            );
        }

        if (
            typeof new_password !== "string" ||
            new_password.length < 8 ||
            Buffer.byteLength(new_password, "utf8") > 72
        ) {
            throw new AppError(
                "New password must contain at least 8 characters and no more than 72 UTF-8 bytes",
                400
            );
        }

        await changePassword(
            userId,
            {
                current_password,
                new_password
            }
        );

        res.json({
            message: "Password updated successfully"
        });

    } catch (error) {
        next(error);
    }
}