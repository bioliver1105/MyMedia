import pool from "../config/database";

import type {
    ActivityItem,
    ActivityQueryOptions,
    ActivityResponse
} from "../types/activity.types";

export async function getActivityHistory(
    userId: number,
    options: ActivityQueryOptions
): Promise<ActivityResponse> {

    const values: unknown[] = [userId];

    const conditions = [
        "user_id = $1"
    ];

    if (options.type) {

        values.push(options.type);

        conditions.push(
            `activity_type = $${values.length}`
        );
    }

    if (options.search) {

        values.push(`%${options.search}%`);

        conditions.push(`
            (
                media_title ILIKE $${values.length}
                OR collection_name ILIKE $${values.length}
            )
        `);
    }

    const where = conditions.join(" AND ");

    const offset =
        (options.page - 1) * options.limit;

    const countResult = await pool.query(
        `
        SELECT COUNT(*)::int AS total
        FROM activity_history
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

    const result = await pool.query<ActivityItem>(
        `
        SELECT
            id,
            user_id,
            media_id,
            media_title,
            activity_type,
            duration_minutes,
            collection_id,
            collection_name,
            details,
            activity_date
        FROM activity_history
        WHERE ${where}

        ORDER BY activity_date DESC, id DESC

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