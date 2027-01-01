import type {
    Request,
    Response
} from "express";

import {
    searchTmdb,
    getPopularTmdb,
    getTmdbDetails
} from "../services/tmdb.service";

function parseType(value: unknown) {

    if (value === undefined) {
        return "movie";
    }

    if (value === "movie" || value === "tv") {
        return value;
    }

    return null;
}

function parsePage(value: unknown): number | null {

    if (value === undefined) {
        return 1;
    }

    if (typeof value !== "string") {
        return null;
    }

    const page = Number(value);

    if (
        !Number.isSafeInteger(page) ||
        page < 1 ||
        page > 500
    ) {
        return null;
    }

    return page;
}

export async function search(
    req: Request,
    res: Response
) {

    const { query } = req.query;

    const type = parseType(req.query.type);

    const page = parsePage(req.query.page);

    if (
        typeof query !== "string" ||
        query.trim().length === 0 ||
        query.length > 200
    ) {
        return res.status(400).json({
            message: "Invalid search query"
        });
    }

    if (!type || page === null) {
        return res.status(400).json({
            message: "Invalid media type or page"
        });
    }

    try {

        const result = await searchTmdb(
            query.trim(),
            type,
            page
        );

        return res.json(result);

    } catch (error) {

        console.error("TMDB search failed:", error);

        return res.status(502).json({
            message: "Failed to search TMDB"
        });
    }
}

export async function popular(
    req: Request,
    res: Response
) {

    const type = parseType(req.query.type);

    const page = parsePage(req.query.page);

    if (!type || page === null) {
        return res.status(400).json({
            message: "Invalid media type or page"
        });
    }

    try {

        const result = await getPopularTmdb(
            type,
            page
        );

        return res.json(result);

    } catch (error) {

        console.error("TMDB popular failed:", error);

        return res.status(502).json({
            message: "Failed to retrieve popular media"
        });
    }
}

export async function details(
    req: Request,
    res: Response
) {

    const type = parseType(req.params.type);

    const id = Number(req.params.id);

    if (
        !type ||
        !Number.isSafeInteger(id) ||
        id <= 0
    ) {
        return res.status(400).json({
            message: "Invalid media type or ID"
        });
    }

    try {

        const result = await getTmdbDetails(
            id,
            type
        );

        return res.json(result);

    } catch (error) {

        console.error("TMDB details failed:", error);

        return res.status(502).json({
            message: "Failed to retrieve media details"
        });
    }
}