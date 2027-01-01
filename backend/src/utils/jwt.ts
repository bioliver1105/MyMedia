import jwt from "jsonwebtoken";

import type {
    SignOptions
} from "jsonwebtoken";

function getJwtSecret(): string {

    const secret = process.env.JWT_SECRET;

    if (!secret || secret.length < 32) {
        throw new Error(
            "JWT_SECRET is missing or too short"
        );
    }

    return secret;
}

export function generateToken(
    userId: number
): string {

    const expiresIn = (
        process.env.JWT_EXPIRES_IN || "7d"
    ) as SignOptions["expiresIn"];

    return jwt.sign(
        {},
        getJwtSecret(),
        {
            subject: String(userId),
            expiresIn,
            algorithm: "HS256",
            issuer: "mymedia-api",
            audience: "mymedia-client"
        }
    );
}

export function verifyToken(
    token: string
): number {

    const decoded = jwt.verify(
        token,
        getJwtSecret(),
        {
            algorithms: ["HS256"],
            issuer: "mymedia-api",
            audience: "mymedia-client"
        }
    );

    if (
        typeof decoded === "string" ||
        typeof decoded.sub !== "string" ||
        typeof decoded.exp !== "number"
    ) {
        throw new Error("Invalid token");
    }

    const userId = Number(decoded.sub);

    if (
        !Number.isSafeInteger(userId) ||
        userId <= 0
    ) {
        throw new Error("Invalid user ID");
    }

    return userId;
}