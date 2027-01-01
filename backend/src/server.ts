import { errorHandler } from "./middleware/error.middleware";
import { requireAuth } from "./middleware/auth.middleware";
import { AppError } from "./utils/AppError";

import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import pool from "./config/database";

import mediaRoutes from "./routes/media.routes";
import tmdbRoutes from "./routes/tmdb.routes";
import importRoutes from "./routes/import.routes";
import authRoutes from "./routes/auth.routes";
import libraryRoutes from "./routes/library.routes";
import collectionRoutes from "./routes/collection.routes";
import statisticsRoutes from "./routes/statistics.routes";
import activityRoutes from "./routes/activity.routes";
import accountRoutes from "./routes/account.routes";

dotenv.config();

if (
    !process.env.JWT_SECRET ||
    process.env.JWT_SECRET.length < 32
) {
    throw new Error("JWT_SECRET must be configured");
}

const app = express();

const PORT = Number(process.env.PORT || 3000);

const FRONTEND_URL =
    process.env.FRONTEND_URL ||
    "http://localhost:5173";

app.disable("x-powered-by");

app.use(helmet());

app.use(cors({
    origin: FRONTEND_URL
}));

app.use(express.json({
    limit: "100kb"
}));

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 600,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: {
        status: "error",
        message: "Too many requests. Please try again later."
    }
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        status: "error",
        message: "Too many authentication attempts. Please try again later."
    }
});

app.use("/api", apiLimiter);

app.get("/", (req, res) => {

    res.json({
        message: "Welcome to MyMedia API"
    });

});

app.get("/api/health", async (req, res) => {

    try {

        const result = await pool.query(
            "SELECT NOW() AS current_time"
        );

        res.json({
            status: "success",
            database: "connected",
            time: result.rows[0].current_time
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            status: "error",
            database: "disconnected"
        });

    }

});

app.use("/api/auth/login", authLimiter);

app.use("/api/auth/register", authLimiter);

app.use("/api/account/password", authLimiter);

app.use("/api/auth", authRoutes);

app.use(
    "/api/media",
    requireAuth,
    (req, res, next) => {

        if (
            req.method !== "GET" &&
            req.method !== "HEAD"
        ) {
            return next(
                new AppError(
                    "Direct catalogue modification is disabled",
                    403
                )
            );
        }

        next();

    },
    mediaRoutes
);

app.use("/api/tmdb", requireAuth, tmdbRoutes);

app.use("/api/import", requireAuth, importRoutes);

app.use("/api/library", libraryRoutes);

app.use("/api/collections", collectionRoutes);

app.use("/api/statistics", statisticsRoutes);

app.use("/api/activity", activityRoutes);

app.use("/api/account", accountRoutes);

app.use((req, res, next) => {

    next(
        new AppError("Route not found", 404)
    );

});

app.use(errorHandler);

app.listen(PORT, () => {

    console.log(
        `MyMedia server running on http://localhost:${PORT}`
    );

});