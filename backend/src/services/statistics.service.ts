import pool from "../config/database";

import type {
    StatisticsOverview,
    MediaDistribution,
    RatingDistribution,
    MonthlyActivity,
    StatisticsMediaItem,
    UserStatistics
} from "../types/statistics.types";

export async function getUserStatistics(
    userId: number
): Promise<UserStatistics> {

    const [
        overview,
        mediaDistribution,
        ratingDistribution,
        monthlyActivity,
        recentlyAdded,
        highestRated
    ] = await Promise.all([

        pool.query<StatisticsOverview>(
            `
            SELECT
                COUNT(*)::int AS total_media,

                COUNT(*) FILTER (
                    WHERE status = 'planned'
                )::int AS planned,

                COUNT(*) FILTER (
                    WHERE status = 'in_progress'
                )::int AS in_progress,

                COUNT(*) FILTER (
                    WHERE status = 'completed'
                )::int AS completed,

                COUNT(*) FILTER (
                    WHERE status = 'on_hold'
                )::int AS on_hold,

                COUNT(*) FILTER (
                    WHERE status = 'dropped'
                )::int AS dropped,

                COUNT(*) FILTER (
                    WHERE is_favourite = TRUE
                )::int AS favourites,

                COUNT(rating)::int AS rated_media,

                ROUND(
                    AVG(rating), 1
                )::float AS average_rating,

                (
                    SELECT COUNT(*)::int
                    FROM collections
                    WHERE user_id = $1
                ) AS collections

            FROM user_libraries
            WHERE user_id = $1
            `,
            [userId]
        ),

        pool.query<MediaDistribution>(
            `
            SELECT
                m.media_type,
                COUNT(*)::int AS count

            FROM user_libraries ul

            JOIN media_items m
                ON m.id = ul.media_id

            WHERE ul.user_id = $1

            GROUP BY m.media_type

            ORDER BY count DESC, m.media_type ASC
            `,
            [userId]
        ),

        pool.query<RatingDistribution>(
            `
            SELECT
                r.rating,
                COUNT(ul.rating)::int AS count

            FROM generate_series(1, 10)
                AS r(rating)

            LEFT JOIN user_libraries ul
                ON ul.rating = r.rating
                AND ul.user_id = $1

            GROUP BY r.rating

            ORDER BY r.rating
            `,
            [userId]
        ),

        pool.query<MonthlyActivity>(
            `
            WITH months AS (

                SELECT generate_series(
                    DATE_TRUNC('month', CURRENT_TIMESTAMP)
                        - INTERVAL '5 months',

                    DATE_TRUNC('month', CURRENT_TIMESTAMP),

                    INTERVAL '1 month'
                ) AS month

            ),

            added_counts AS (

                SELECT
                    DATE_TRUNC(
                        'month', added_at
                    ) AS month,

                    COUNT(*)::int AS count

                FROM user_libraries

                WHERE user_id = $1

                GROUP BY 1

            ),

            completed_counts AS (

                SELECT
                    DATE_TRUNC(
                        'month', finished_at
                    ) AS month,

                    COUNT(*)::int AS count

                FROM user_libraries

                WHERE user_id = $1

                AND status = 'completed'

                AND finished_at IS NOT NULL

                GROUP BY 1

            )

            SELECT

                TO_CHAR(
                    months.month, 'YYYY-MM'
                ) AS month,

                COALESCE(
                    added_counts.count, 0
                )::int AS added,

                COALESCE(
                    completed_counts.count, 0
                )::int AS completed

            FROM months

            LEFT JOIN added_counts
                ON added_counts.month = months.month

            LEFT JOIN completed_counts
                ON completed_counts.month = months.month

            ORDER BY months.month
            `,
            [userId]
        ),

        pool.query<StatisticsMediaItem>(
            `
            SELECT
                ul.media_id,
                m.title,
                m.media_type,
                m.poster_url,
                m.release_date,
                ul.status,
                ul.rating,
                ul.is_favourite,
                ul.added_at

            FROM user_libraries ul

            JOIN media_items m
                ON m.id = ul.media_id

            WHERE ul.user_id = $1

            ORDER BY
                ul.added_at DESC,
                ul.id DESC

            LIMIT 6
            `,
            [userId]
        ),

        pool.query<StatisticsMediaItem>(
            `
            SELECT
                ul.media_id,
                m.title,
                m.media_type,
                m.poster_url,
                m.release_date,
                ul.status,
                ul.rating,
                ul.is_favourite,
                ul.added_at

            FROM user_libraries ul

            JOIN media_items m
                ON m.id = ul.media_id

            WHERE ul.user_id = $1

            AND ul.rating IS NOT NULL

            ORDER BY
                ul.rating DESC,
                ul.added_at DESC,
                ul.id DESC

            LIMIT 6
            `,
            [userId]
        )

    ]);

    return {
        overview: overview.rows[0],

        media_distribution:
            mediaDistribution.rows,

        rating_distribution:
            ratingDistribution.rows,

        monthly_activity:
            monthlyActivity.rows,

        recently_added:
            recentlyAdded.rows,

        highest_rated:
            highestRated.rows
    };
}