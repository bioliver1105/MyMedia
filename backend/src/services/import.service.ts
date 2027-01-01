import pool from "../config/database";

import { getTmdbDetails } from "./tmdb.service";

import type {
    TmdbMediaType
} from "../types/tmdb.types";

export async function importTmdbMedia(
    type: TmdbMediaType,
    id: number
) {

    const media = await getTmdbDetails(id, type);

    const result = await pool.query(
        `
        INSERT INTO media_items (
            title,
            media_type,
            description,
            release_date,
            poster_url,
            external_id,
            external_source
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)

        ON CONFLICT ON CONSTRAINT unique_external_media

        DO UPDATE SET
            title = EXCLUDED.title,
            description = EXCLUDED.description,
            release_date = EXCLUDED.release_date,
            poster_url = EXCLUDED.poster_url

        RETURNING *
        `,
        [
            media.title.slice(0, 255),
            media.media_type,
            media.description,
            media.release_date || null,
            media.poster_url,
            media.external_id,
            media.external_source
        ]
    );

    return result.rows[0];
}