import { apiRequest } from "./api";

import type {
    TmdbMediaType,
    ExternalMediaItem,
    ExternalMediaResponse
} from "../types/tmdb.types";

export async function searchTmdb(
    query: string,
    type: TmdbMediaType = "movie",
    page: number = 1,
    signal?: AbortSignal
): Promise<ExternalMediaResponse> {

    const params = new URLSearchParams({
        query,
        type,
        page: String(page)
    });

    return apiRequest<ExternalMediaResponse>(
        `/tmdb/search?${params.toString()}`,
        { signal }
    );
}

export async function getPopularTmdb(
    type: TmdbMediaType = "movie",
    page: number = 1,
    signal?: AbortSignal
): Promise<ExternalMediaResponse> {

    const params = new URLSearchParams({
        type,
        page: String(page)
    });

    return apiRequest<ExternalMediaResponse>(
        `/tmdb/popular?${params.toString()}`,
        { signal }
    );
}

export async function getTmdbDetails(
    type: TmdbMediaType,
    id: number,
    signal?: AbortSignal
): Promise<ExternalMediaItem> {

    return apiRequest<ExternalMediaItem>(
        `/tmdb/${type}/${id}`,
        { signal }
    );
}