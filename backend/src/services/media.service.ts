import pool from "../config/database";

import type {
    MediaItem,
    CreateMediaInput,
    UpdateMediaInput,
    MediaQueryOptions,
    MediaListResponse
} from "../types/media.types";

export const getAllMedia = async (
    options: MediaQueryOptions
): Promise<MediaListResponse> => {

    const {
        type,
        search,
        sort,
        order,
        limit,
        offset
    } = options;

    const validSorts = [
        "id",
        "title",
        "release_date",
        "created_at"
    ];

    if (!validSorts.includes(sort)) {
        throw new Error("Invalid sorting column");
    }

    if (order !== "asc" && order !== "desc") {
        throw new Error("Invalid sorting order");
    }

    let whereClause = `
        WHERE 1 = 1
    `;

    const filterValues: (string | number)[] = [];

    if (type !== undefined) {
        filterValues.push(type);

        whereClause +=
            ` AND media_type = $${filterValues.length}`;
    }

    if (search !== undefined) {
        filterValues.push(`%${search}%`);

        whereClause +=
            ` AND title ILIKE $${filterValues.length}`;
    }

    const countQuery = `
        SELECT COUNT(*) AS total
        FROM media_items
        ${whereClause}
    `;

    const mediaValues = [...filterValues];

    let mediaQuery = `
        SELECT *
        FROM media_items
        ${whereClause}
        ORDER BY ${sort} ${order}, id ASC
    `;

    mediaValues.push(limit);

    mediaQuery += ` LIMIT $${mediaValues.length}`;

    mediaValues.push(offset);

    mediaQuery += ` OFFSET $${mediaValues.length}`;

    console.log("Media SQL:", mediaQuery);
    console.log("Media parameters:", mediaValues);

    console.log("Count SQL:", countQuery);
    console.log("Count parameters:", filterValues);

    const [mediaResult, countResult] = await Promise.all([
        pool.query<MediaItem>(
            mediaQuery,
            mediaValues
        ),

        pool.query<{ total: string }>(
            countQuery,
            filterValues
        )
    ]);

    const total = Number(countResult.rows[0].total);

    const page = Math.floor(offset / limit) + 1;

    const totalPages = Math.ceil(total / limit);

    return {
        data: mediaResult.rows,

        pagination: {
            total,
            page,
            limit,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1
        }
    };
};

export const getMediaById = async (
    id: number
): Promise<MediaItem | null> => {

    const result = await pool.query<MediaItem>(
        "SELECT * FROM media_items WHERE id = $1",
        [id]
    );

    return result.rows[0] ?? null;
};

export const createMedia = async (
    data: CreateMediaInput
): Promise<MediaItem> => {

    const result = await pool.query<MediaItem>(
        `
        INSERT INTO media_items (
            title,
            media_type,
            description,
            release_date
        )
        VALUES ($1, $2, $3, $4)
        RETURNING *
        `,
        [
            data.title,
            data.media_type,
            data.description,
            data.release_date
        ]
    );

    return result.rows[0];
};

export const updateMedia = async (
    id: number,
    data: UpdateMediaInput
): Promise<MediaItem | null> => {

    const updates: string[] = [];
    const values: (string | number | null)[] = [];

    if (data.title !== undefined) {
        values.push(data.title);
        updates.push(`title = $${values.length}`);
    }

    if (data.media_type !== undefined) {
        values.push(data.media_type);
        updates.push(`media_type = $${values.length}`);
    }

    if (data.description !== undefined) {
        values.push(data.description);
        updates.push(`description = $${values.length}`);
    }

    if (data.release_date !== undefined) {
        values.push(data.release_date);
        updates.push(`release_date = $${values.length}`);
    }

    if (updates.length === 0) {
        throw new Error("No fields to update");
    }

    values.push(id);

    const query = `
        UPDATE media_items
        SET ${updates.join(", ")}
        WHERE id = $${values.length}
        RETURNING *
    `;

    console.log("SQL:", query);
    console.log("Parameters:", values);

    const result = await pool.query<MediaItem>(
        query,
        values
    );

    return result.rows[0] ?? null;
};

export const deleteMedia = async (
    id: number
): Promise<MediaItem | null> => {

    const result = await pool.query<MediaItem>(
        `
        DELETE FROM media_items
        WHERE id = $1
        RETURNING *
        `,
        [id]
    );

    return result.rows[0] ?? null;
};