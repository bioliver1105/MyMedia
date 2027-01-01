export type TmdbMediaType = "movie" | "tv";

export interface ExternalMediaItem {
    external_id: string;
    external_source: "tmdb";
    title: string;
    media_type: TmdbMediaType;
    description: string | null;
    release_date: string | null;
    poster_url: string | null;
    backdrop_url: string | null;
    vote_average: number;
    vote_count: number;
}

export interface TmdbPagination {
    page: number;
    totalPages: number;
    total: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

export interface ExternalMediaResponse {
    data: ExternalMediaItem[];
    pagination: TmdbPagination;
}