import bcrypt from "bcrypt";

import pool from "../config/database";
import { AppError } from "../utils/AppError";

import type {
    AccountProfile,
    UpdateProfileInput,
    ChangePasswordInput
} from "../types/account.types";

const PROFILE_COLUMNS = `
    id,
    username,
    email,
    display_name,
    avatar_url,
    created_at
`;

export async function getProfile(
    userId: number
): Promise<AccountProfile> {

    const result = await pool.query<AccountProfile>(
        `
        SELECT ${PROFILE_COLUMNS}
        FROM users
        WHERE id = $1
        `,
        [userId]
    );

    if (!result.rows[0]) {
        throw new AppError("User not found", 404);
    }

    return result.rows[0];
}

export async function updateProfile(
    userId: number,
    input: UpdateProfileInput
): Promise<AccountProfile> {

    const result = await pool.query<AccountProfile>(
        `
        UPDATE users
        SET
            display_name = $2,
            avatar_url = $3
        WHERE id = $1
        RETURNING ${PROFILE_COLUMNS}
        `,
        [
            userId,
            input.display_name,
            input.avatar_url
        ]
    );

    if (!result.rows[0]) {
        throw new AppError("User not found", 404);
    }

    return result.rows[0];
}

export async function changePassword(
    userId: number,
    input: ChangePasswordInput
): Promise<void> {

    const result = await pool.query<{
        password_hash: string;
    }>(
        `
        SELECT password_hash
        FROM users
        WHERE id = $1
        `,
        [userId]
    );

    const user = result.rows[0];

    if (!user) {
        throw new AppError("User not found", 404);
    }

    const validPassword = await bcrypt.compare(
        input.current_password,
        user.password_hash
    );

    if (!validPassword) {
        throw new AppError(
            "Current password is incorrect",
            400
        );
    }

    const samePassword = await bcrypt.compare(
        input.new_password,
        user.password_hash
    );

    if (samePassword) {
        throw new AppError(
            "New password must be different",
            400
        );
    }

    const passwordHash = await bcrypt.hash(
        input.new_password,
        12
    );

    const updated = await pool.query(
        `
        UPDATE users
        SET password_hash = $2
        WHERE id = $1
        AND password_hash = $3
        RETURNING id
        `,
        [
            userId,
            passwordHash,
            user.password_hash
        ]
    );

    if (!updated.rows[0]) {
        throw new AppError(
            "Password changed concurrently. Please try again.",
            409
        );
    }
}