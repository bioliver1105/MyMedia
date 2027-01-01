export const ACTIVITY_TYPES = [
    "added",
    "started",
    "completed",
    "rewatched",
    "reviewed",
    "dropped",
    "removed",
    "status_changed",
    "rating_changed",
    "favourite_added",
    "favourite_removed",
    "collection_created",
    "collection_updated",
    "collection_deleted",
    "collection_item_added",
    "collection_item_removed"
] as const;

export type ActivityType =
    typeof ACTIVITY_TYPES[number];

export interface ActivityItem {
    id: number;
    user_id: number;
    media_id: number | null;
    media_title: string | null;
    activity_type: ActivityType;
    duration_minutes: number | null;
    collection_id: number | null;
    collection_name: string | null;
    details: Record<string, unknown>;
    activity_date: string;
}

export interface ActivityQueryOptions {
    type?: ActivityType;
    search?: string;
    page: number;
    limit: number;
}

export interface ActivityResponse {
    data: ActivityItem[];

    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}