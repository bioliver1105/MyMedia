import pool from "../config/database";
import { AppError } from "../utils/AppError";

import type {
    LibraryItem,
    LibraryEntry,
    LibraryQueryOptions,
    LibraryResponse,
    UpdateLibraryInput
} from "../types/library.types";

const LIBRARY_COLUMNS = `
    ul.*,
    m.title,
    m.media_type,
    m.description,
    m.release_date,
    m.poster_url,
    m.external_id,
    m.external_source
`;

const LIBRARY_JOIN = `
    FROM user_libraries ul
    JOIN media_items m
        ON ul.media_id = m.id
`;

export async function getLibrary(
    userId: number,
    options: LibraryQueryOptions
): Promise<LibraryResponse> {

    const values: unknown[] = [userId];

    const conditions = [
        "ul.user_id = $1"
    ];

    if (options.status) {
        values.push(options.status);
        conditions.push(
            `ul.status = $${values.length}`
        );
    }

    if (options.type) {
        values.push(options.type);
        conditions.push(
            `m.media_type = $${values.length}`
        );
    }

    if (options.search) {
        values.push(`%${options.search}%`);
        conditions.push(
            `m.title ILIKE $${values.length}`
        );
    }

    if (options.favourite !== undefined) {
        values.push(options.favourite);
        conditions.push(
            `ul.is_favourite = $${values.length}`
        );
    }

    const where = conditions.join(" AND ");

    const sortColumns = {
        added_at: "ul.added_at",
        title: "m.title",
        rating: "ul.rating",
        release_date: "m.release_date"
    };

    const sortColumn =
        sortColumns[options.sort ?? "added_at"];

    const order =
        options.order === "asc" ? "ASC" : "DESC";

    const offset =
        (options.page - 1) * options.limit;

    const countResult = await pool.query(
        `
        SELECT COUNT(*) AS total
        ${LIBRARY_JOIN}
        WHERE ${where}
        `,
        values
    );

    const total = Number(
        countResult.rows[0].total
    );

    const totalPages = Math.ceil(
        total / options.limit
    );

    const result = await pool.query<LibraryItem>(
        `
        SELECT ${LIBRARY_COLUMNS}
        ${LIBRARY_JOIN}
        WHERE ${where}

        ORDER BY
            ${sortColumn} ${order} NULLS LAST,
            ul.id ASC

        LIMIT $${values.length + 1}
        OFFSET $${values.length + 2}
        `,
        [
            ...values,
            options.limit,
            offset
        ]
    );

    return {
        data: result.rows,
        pagination: {
            total,
            page: options.page,
            limit: options.limit,
            totalPages,
            hasNextPage:
                options.page < totalPages,
            hasPreviousPage:
                options.page > 1
        }
    };
}

export async function getLibraryItem(
    userId: number,
    mediaId: number
): Promise<LibraryItem> {

    const result = await pool.query<LibraryItem>(
        `
        SELECT ${LIBRARY_COLUMNS}
        ${LIBRARY_JOIN}
        WHERE ul.user_id = $1
        AND ul.media_id = $2
        `,
        [userId, mediaId]
    );

    const item = result.rows[0];

    if (!item) {
        throw new AppError(
            "Media is not in your library",
            404
        );
    }

    return item;
}

export async function addToLibrary(
    userId: number,
    mediaId: number
): Promise<LibraryItem> {

    const mediaResult = await pool.query(
        `
        SELECT id
        FROM media_items
        WHERE id = $1
        `,
        [mediaId]
    );

    if (mediaResult.rows.length === 0) {
        throw new AppError(
            "Media not found",
            404
        );
    }

    await pool.query(
        `
        INSERT INTO user_libraries (
            user_id,
            media_id
        )
        VALUES ($1, $2)

        ON CONFLICT (user_id, media_id)
        DO NOTHING
        `,
        [userId, mediaId]
    );

    return getLibraryItem(userId, mediaId);
}

export async function updateLibraryItem(
    userId: number,
    mediaId: number,
    input: UpdateLibraryInput
): Promise<LibraryItem> {

    const values: unknown[] = [
        userId,
        mediaId
    ];

    const updates: string[] = [];

    if (input.status !== undefined) {

        values.push(input.status);

        const param = `$${values.length}::varchar`;

        updates.push(`status = ${param}`);

        updates.push(`
            started_at = CASE
                WHEN ${param} IN (
                    'in_progress',
                    'completed'
                )
                THEN COALESCE(started_at, NOW())
                ELSE started_at
            END
        `);

        updates.push(`
            finished_at = CASE
                WHEN ${param} = 'completed'
                THEN COALESCE(finished_at, NOW())
                ELSE NULL
            END
        `);
    }

    if (input.is_favourite !== undefined) {

        values.push(input.is_favourite);

        updates.push(
            `is_favourite = $${values.length}::boolean`
        );
    }

    if (input.rating !== undefined) {

        values.push(input.rating);

        updates.push(
            `rating = $${values.length}::smallint`
        );
    }

    if (input.notes !== undefined) {

        values.push(input.notes);

        updates.push(
            `notes = $${values.length}::text`
        );
    }

    if (updates.length === 0) {
        throw new AppError(
            "No valid fields to update",
            400
        );
    }

    const result = await pool.query<LibraryEntry>(
        `
        UPDATE user_libraries
        SET ${updates.join(", ")}
        WHERE user_id = $1
        AND media_id = $2
        RETURNING *
        `,
        values
    );

    if (result.rows.length === 0) {
        throw new AppError(
            "Media is not in your library",
            404
        );
    }

    return getLibraryItem(userId, mediaId);
}

export async function removeFromLibrary(
    userId: number,
    mediaId: number
): Promise<void> {

    const result = await pool.query(
        `
        DELETE FROM user_libraries
        WHERE user_id = $1
        AND media_id = $2
        RETURNING id
        `,
        [userId, mediaId]
    );

    if (result.rows.length === 0) {
        throw new AppError(
            "Media is not in your library",
            404
        );
    }
}