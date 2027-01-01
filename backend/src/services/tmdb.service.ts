import type {
    TmdbItem,
    TmdbResponse,
    TmdbMediaType,
    ExternalMediaItem,
    ExternalMediaResponse
} from "../types/tmdb.types";

const TMDB_BASE_URL =
    "https://api.themoviedb.org/3";

const TMDB_IMAGE_URL =
    "https://image.tmdb.org/t/p";

async function tmdbRequest<T>(
    endpoint: string,
    params: Record<string, string> = {}
): Promise<T> {

    const token = process.env.TMDB_ACCESS_TOKEN;

    if (!token) {
        throw new Error(
            "TMDB access token is not configured"
        );
    }

    const url = new URL(
        `${TMDB_BASE_URL}${endpoint}`
    );

    Object.entries(params).forEach(
        ([key, value]) => {
            url.searchParams.set(key, value);
        }
    );

    const response = await fetch(url, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json"
        },
        signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
        throw new Error(
            `TMDB request failed: ${response.status}`
        );
    }

    return await response.json() as T;
}

function normaliseMedia(
    item: TmdbItem,
    type: TmdbMediaType
): ExternalMediaItem {

    return {
        external_id: `${type}:${item.id}`,

        external_source: "tmdb",

        title:
            item.title ||
            item.name ||
            "Unknown title",

        media_type: type,

        description: item.overview || null,

        release_date:
            item.release_date ||
            item.first_air_date ||
            null,

        poster_url: item.poster_path
            ? `${TMDB_IMAGE_URL}/w500${item.poster_path}`
            : null,

        backdrop_url: item.backdrop_path
            ? `${TMDB_IMAGE_URL}/w1280${item.backdrop_path}`
            : null,

        vote_average: item.vote_average ?? 0,

        vote_count: item.vote_count ?? 0
    };
}

function normaliseResponse(
    response: TmdbResponse,
    type: TmdbMediaType
): ExternalMediaResponse {

    const totalPages = Math.min(
        response.total_pages,
        500
    );

    return {
        data: response.results.map(
            item => normaliseMedia(item, type)
        ),

        pagination: {
            page: response.page,

            totalPages,

            total: response.total_results,

            hasNextPage:
                response.page < totalPages,

            hasPreviousPage:
                response.page > 1
        }
    };
}

export async function searchTmdb(
    query: string,
    type: TmdbMediaType = "movie",
    page: number = 1
): Promise<ExternalMediaResponse> {

    const response =
        await tmdbRequest<TmdbResponse>(
            `/search/${type}`,
            {
                query,
                page: String(page),
                language: "en-US",
                include_adult: "false"
            }
        );

    return normaliseResponse(response, type);
}

export async function getPopularTmdb(
    type: TmdbMediaType = "movie",
    page: number = 1
): Promise<ExternalMediaResponse> {

    const response =
        await tmdbRequest<TmdbResponse>(
            `/${type}/popular`,
            {
                page: String(page),
                language: "en-US"
            }
        );

    return normaliseResponse(response, type);
}

export async function getTmdbDetails(
    id: number,
    type: TmdbMediaType
): Promise<ExternalMediaItem> {

    const response =
        await tmdbRequest<TmdbItem>(
            `/${type}/${id}`,
            {
                language: "en-US"
            }
        );

    return normaliseMedia(response, type);
}