import pool from "../config/database";

import { AppError } from "../utils/AppError";

import type {
    Collection,
    CollectionDetails,
    CollectionItem,
    CreateCollectionInput,
    UpdateCollectionInput
} from "../types/collection.types";

const COLLECTION_COLUMNS = `
    c.*,
    (
        SELECT COUNT(*)::int
        FROM collection_items ci
        WHERE ci.collection_id = c.id
    ) AS item_count
`;

function handleDatabaseError(error: unknown): never {

    if (
        typeof error === "object" &&
        error !== null &&
        "code" in error
    ) {

        if (error.code === "23505") {
            throw new AppError(
                "A collection with this name already exists",
                409
            );
        }

        if (error.code === "22001") {
            throw new AppError(
                "Collection name is too long",
                400
            );
        }

        if (error.code === "23503") {
            throw new AppError(
                "Referenced resource no longer exists",
                404
            );
        }
    }

    throw error;
}

export async function getCollections(
    userId: number
): Promise<Collection[]> {

    const result = await pool.query<Collection>(
        `
        SELECT ${COLLECTION_COLUMNS}
        FROM collections c
        WHERE c.user_id = $1
        ORDER BY c.created_at DESC, c.id DESC
        `,
        [userId]
    );

    return result.rows;
}

export async function getCollection(
    userId: number,
    collectionId: number
): Promise<Collection> {

    const result = await pool.query<Collection>(
        `
        SELECT ${COLLECTION_COLUMNS}
        FROM collections c
        WHERE c.user_id = $1
        AND c.id = $2
        `,
        [userId, collectionId]
    );

    if (!result.rows[0]) {
        throw new AppError(
            "Collection not found",
            404
        );
    }

    return result.rows[0];
}

export async function getCollectionDetails(
    userId: number,
    collectionId: number
): Promise<CollectionDetails> {

    const collection = await getCollection(
        userId,
        collectionId
    );

    const result = await pool.query<CollectionItem>(
        `
        SELECT
            m.*,
            ci.collection_id,
            ci.media_id,
            ci.added_at
        FROM collection_items ci
        JOIN media_items m
            ON m.id = ci.media_id
        JOIN collections c
            ON c.id = ci.collection_id
        WHERE ci.collection_id = $1
        AND c.user_id = $2
        ORDER BY ci.added_at DESC, ci.media_id DESC
        `,
        [collectionId, userId]
    );

    return {
        ...collection,
        items: result.rows
    };
}

export async function createCollection(
    userId: number,
    input: CreateCollectionInput
): Promise<Collection> {

    try {

        const result = await pool.query(
            `
            INSERT INTO collections (
                user_id,
                name,
                description,
                is_public
            )
            VALUES ($1, $2, $3, FALSE)
            RETURNING id
            `,
            [
                userId,
                input.name.trim(),
                input.description ?? null
            ]
        );

        return getCollection(
            userId,
            result.rows[0].id
        );

    } catch (error) {

        handleDatabaseError(error);

    }
}

export async function updateCollection(
    userId: number,
    collectionId: number,
    input: UpdateCollectionInput
): Promise<Collection> {

    const updates: string[] = [];

    const values: unknown[] = [
        userId,
        collectionId
    ];

    if (input.name !== undefined) {

        values.push(input.name.trim());

        updates.push(
            `name = $${values.length}`
        );
    }

    if (input.description !== undefined) {

        values.push(input.description);

        updates.push(
            `description = $${values.length}`
        );
    }

    if (updates.length === 0) {
        throw new AppError(
            "No fields to update",
            400
        );
    }

    try {

        const result = await pool.query(
            `
            UPDATE collections
            SET ${updates.join(", ")}
            WHERE user_id = $1
            AND id = $2
            RETURNING id
            `,
            values
        );

        if (!result.rows[0]) {
            throw new AppError(
                "Collection not found",
                404
            );
        }

        return getCollection(
            userId,
            collectionId
        );

    } catch (error) {

        handleDatabaseError(error);

    }
}

export async function deleteCollection(
    userId: number,
    collectionId: number
): Promise<void> {

    const result = await pool.query(
        `
        DELETE FROM collections
        WHERE user_id = $1
        AND id = $2
        RETURNING id
        `,
        [userId, collectionId]
    );

    if (!result.rows[0]) {
        throw new AppError(
            "Collection not found",
            404
        );
    }
}

export async function addCollectionItem(
    userId: number,
    collectionId: number,
    mediaId: number
): Promise<CollectionDetails> {

    await getCollection(
        userId,
        collectionId
    );

    const media = await pool.query(
        `
        SELECT id
        FROM media_items
        WHERE id = $1
        `,
        [mediaId]
    );

    if (!media.rows[0]) {
        throw new AppError(
            "Media not found",
            404
        );
    }

    try {

        await pool.query(
            `
            INSERT INTO collection_items (
                collection_id,
                media_id
            )
            SELECT c.id, $3
            FROM collections c
            WHERE c.id = $1
            AND c.user_id = $2
            ON CONFLICT (
                collection_id,
                media_id
            )
            DO NOTHING
            `,
            [
                collectionId,
                userId,
                mediaId
            ]
        );

        return getCollectionDetails(
            userId,
            collectionId
        );

    } catch (error) {

        handleDatabaseError(error);

    }
}

export async function removeCollectionItem(
    userId: number,
    collectionId: number,
    mediaId: number
): Promise<void> {

    const result = await pool.query(
        `
        DELETE FROM collection_items ci
        USING collections c
        WHERE ci.collection_id = c.id
        AND c.user_id = $1
        AND ci.collection_id = $2
        AND ci.media_id = $3
        RETURNING ci.media_id
        `,
        [
            userId,
            collectionId,
            mediaId
        ]
    );

    if (!result.rows[0]) {
        throw new AppError(
            "Collection item not found",
            404
        );
    }
}