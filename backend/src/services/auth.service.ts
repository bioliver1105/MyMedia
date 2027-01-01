import bcrypt from "bcrypt";

import pool from "../config/database";

import { AppError } from "../utils/AppError";
import { generateToken } from "../utils/jwt";

import type {
    User,
    UserWithPassword,
    RegisterInput,
    LoginInput,
    AuthResponse
} from "../types/auth.types";

const SALT_ROUNDS = 12;

const USER_COLUMNS = `
    id,
    username,
    email,
    display_name,
    avatar_url,
    created_at
`;

export async function registerUser(
    input: RegisterInput
): Promise<AuthResponse> {

    const username =
        input.username.trim().toLowerCase();

    const email =
        input.email.trim().toLowerCase();

    const displayName =
        input.display_name?.trim() || username;

    const existingUser = await pool.query(
        `
        SELECT id
        FROM users
        WHERE LOWER(username) = $1
        OR LOWER(email) = $2
        `,
        [username, email]
    );

    if (existingUser.rows.length > 0) {

        throw new AppError(
            "Username or email is already in use",
            409
        );

    }

    const passwordHash = await bcrypt.hash(
        input.password,
        SALT_ROUNDS
    );

    let user: User;

    try {

        const result = await pool.query<User>(
            `
            INSERT INTO users (
                username,
                email,
                password_hash,
                display_name
            )
            VALUES ($1, $2, $3, $4)

            RETURNING ${USER_COLUMNS}
            `,
            [
                username,
                email,
                passwordHash,
                displayName
            ]
        );

        user = result.rows[0]!;

    } catch (error) {

        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "23505"
        ) {

            throw new AppError(
                "Username or email is already in use",
                409
            );

        }

        throw error;

    }

    return {
        user,
        token: generateToken(user.id)
    };
}

export async function loginUser(
    input: LoginInput
): Promise<AuthResponse> {

    const email =
        input.email.trim().toLowerCase();

    const result =
        await pool.query<UserWithPassword>(
            `
            SELECT
                ${USER_COLUMNS},
                password_hash
            FROM users
            WHERE LOWER(email) = $1
            LIMIT 1
            `,
            [email]
        );

    const user = result.rows[0];

    if (!user) {

        throw new AppError(
            "Invalid email or password",
            401
        );

    }

    const validPassword = await bcrypt.compare(
        input.password,
        user.password_hash
    );

    if (!validPassword) {

        throw new AppError(
            "Invalid email or password",
            401
        );

    }

    const safeUser: User = {
        id: user.id,
        username: user.username,
        email: user.email,
        display_name: user.display_name,
        avatar_url: user.avatar_url,
        created_at: user.created_at
    };

    return {
        user: safeUser,
        token: generateToken(user.id)
    };
}

export async function getCurrentUser(
    userId: number
): Promise<User> {

    const result = await pool.query<User>(
        `
        SELECT ${USER_COLUMNS}
        FROM users
        WHERE id = $1
        `,
        [userId]
    );

    const user = result.rows[0];

    if (!user) {

        throw new AppError(
            "User not found",
            404
        );

    }

    return user;
}