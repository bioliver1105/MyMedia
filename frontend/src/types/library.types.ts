import type {
    MediaType,
    PaginationMetadata
} from "./media.types";

export type LibraryStatus =
    | "planned"
    | "in_progress"
    | "completed"
    | "on_hold"
    | "dropped";

export interface LibraryItem {
    id: number;
    user_id: number;
    media_id: number;

    title: string;
    media_type: MediaType;
    description: string | null;
    release_date: string | null;
    poster_url: string | null;
    external_id: string | null;
    external_source: string | null;

    status: LibraryStatus;
    is_favourite: boolean;
    rating: number | null;
    notes: string | null;

    started_at: string | null;
    finished_at: string | null;
    added_at: string;
}

export interface LibraryQueryOptions {
    status?: LibraryStatus;
    type?: MediaType;
    search?: string;
    favourite?: boolean;
    sort?: "added_at" | "title" | "rating" | "release_date";
    order?: "asc" | "desc";
    page?: number;
    limit?: number;
}

export interface UpdateLibraryInput {
    status?: LibraryStatus;
    is_favourite?: boolean;
    rating?: number | null;
    notes?: string | null;
}

export interface LibraryResponse {
    data: LibraryItem[];
    pagination: PaginationMetadata;
}

export const LIBRARY_STATUSES: {
    value: LibraryStatus;
    label: string;
}[] = [
    { value: "planned", label: "Planned" },
    { value: "in_progress", label: "In Progress" },
    { value: "completed", label: "Completed" },
    { value: "on_hold", label: "On Hold" },
    { value: "dropped", label: "Dropped" }
];