export type MediaType =
| "movie"
| "tv"
| "book"
| "music"
| "game";

export type MediaSort =
| "id"
| "title"
| "release_date"
| "created_at";

export type SortOrder = "asc" | "desc";

export interface MediaItem {
    id: number;
    title: string;
    media_type: MediaType;
    description: string | null;
    release_date: string | null;
    poster_url: string | null;
    external_id: string | null;
    external_source: string | null;
    created_at: Date;
}

export interface CreateMediaInput {
    title: string;
    media_type: MediaType;
    description: string | null;
    release_date: string | null;
}

export type UpdateMediaInput = Partial<CreateMediaInput>;

export interface MediaQueryOptions {
    type?: MediaType;
    search?: string;
    sort: MediaSort;
    order: SortOrder;
    limit: number;
    offset: number;
}

export interface PaginationMetadata {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface MediaListResponse {
    data: MediaItem[];
    pagination: PaginationMetadata;
}