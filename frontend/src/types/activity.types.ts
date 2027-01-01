import type {
    PaginationMetadata
} from "./media.types";

export const ACTIVITY_LABELS = {
    added: "Added to Library",
    started: "Started",
    completed: "Completed",
    rewatched: "Rewatched",
    reviewed: "Reviewed",
    dropped: "Dropped",
    removed: "Removed from Library",
    status_changed: "Status Changed",
    rating_changed: "Rating Changed",
    favourite_added: "Added to Favourites",
    favourite_removed: "Removed from Favourites",
    collection_created: "Collection Created",
    collection_updated: "Collection Updated",
    collection_deleted: "Collection Deleted",
    collection_item_added: "Added to Collection",
    collection_item_removed: "Removed from Collection"
} as const;

export type ActivityType =
    keyof typeof ACTIVITY_LABELS;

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
    page?: number;
    limit?: number;
}

export interface ActivityResponse {
    data: ActivityItem[];
    pagination: PaginationMetadata;
}