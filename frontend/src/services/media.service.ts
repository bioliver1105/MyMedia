import { apiRequest } from "./api";

import type {
    MediaItem,
    MediaQueryOptions,
    MediaListResponse
} from "../types/media.types";

export const getAllMedia = async (
    options: MediaQueryOptions = {},
    signal?: AbortSignal
): Promise<MediaListResponse> => {

    const params = new URLSearchParams();

    if (options.type !== undefined) {
        params.set("type", options.type);
    }

    if (options.search !== undefined) {
        params.set("search", options.search);
    }

    if (options.sort !== undefined) {
        params.set("sort", options.sort);
    }

    if (options.order !== undefined) {
        params.set("order", options.order);
    }

    if (options.page !== undefined) {
        params.set(
            "page",
            String(options.page)
        );
    }

    if (options.limit !== undefined) {
        params.set(
            "limit",
            String(options.limit)
        );
    }

    const queryString = params.toString();

    const endpoint = queryString
        ? `/media?${queryString}`
        : "/media";

    return apiRequest<MediaListResponse>(
        endpoint,
        { signal }
    );
};

export const getMediaById = async (
    id: number
): Promise<MediaItem> => {

    return apiRequest<MediaItem>(
        `/media/${id}`
    );
};