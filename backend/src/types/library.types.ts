export type LibraryStatus =
    | "planned"
    | "in_progress"
    | "completed"
    | "on_hold"
    | "dropped";

export interface LibraryEntry {
    id: number;
    user_id: number;
    media_id: number;
    status: LibraryStatus;
    is_favourite: boolean;
    rating: number | null;
    notes: string | null;
    started_at: string | null;
    finished_at: string | null;
    added_at: string;
}

export interface LibraryItem extends LibraryEntry {
    title: string;
    media_type: string;
    description: string | null;
    release_date: string | null;
    poster_url: string | null;
    external_id: string | null;
    external_source: string | null;
}

export interface LibraryQueryOptions {
    status?: LibraryStatus;
    type?: string;
    search?: string;
    favourite?: boolean;
    sort?: "added_at" | "title" | "rating" | "release_date";
    order?: "asc" | "desc";
    page: number;
    limit: number;
}

export interface UpdateLibraryInput {
    status?: LibraryStatus;
    is_favourite?: boolean;
    rating?: number | null;
    notes?: string | null;
}

export interface LibraryResponse {
    data: LibraryItem[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}