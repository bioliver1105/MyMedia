export type TmdbMediaType = "movie" | "tv";

export interface TmdbItem {
    id: number;
    media_type?: string;
    title?: string;
    name?: string;
    overview?: string;
    poster_path?: string | null;
    backdrop_path?: string | null;
    release_date?: string;
    first_air_date?: string;
    vote_average?: number;
    vote_count?: number;
}

export interface TmdbResponse {
    page: number;
    results: TmdbItem[];
    total_pages: number;
    total_results: number;
}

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

export interface ExternalMediaResponse {
    data: ExternalMediaItem[];
    pagination: {
        page: number;
        totalPages: number;
        total: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}