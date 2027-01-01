import { apiRequest } from "./api";

import type {
    LibraryItem,
    LibraryQueryOptions,
    LibraryResponse,
    UpdateLibraryInput
} from "../types/library.types";

import type { MediaItem } from "../types/media.types";

export function getLibrary(
    options: LibraryQueryOptions = {},
    signal?: AbortSignal
): Promise<LibraryResponse> {

    const params = new URLSearchParams();

    Object.entries(options).forEach(([key, value]) => {
        if (value !== undefined) {
            params.set(key, String(value));
        }
    });

    const query = params.toString();

    return apiRequest<LibraryResponse>(
        `/library${query ? `?${query}` : ""}`,
        { signal }
    );
}

export function getLibraryItem(
    mediaId: number,
    signal?: AbortSignal
): Promise<LibraryItem> {

    return apiRequest<LibraryItem>(
        `/library/${mediaId}`,
        { signal }
    );
}

export function addToLibrary(
    mediaId: number
): Promise<LibraryItem> {

    return apiRequest<LibraryItem>("/library", {
        method: "POST",
        body: JSON.stringify({
            media_id: mediaId
        })
    });
}

export function updateLibraryItem(
    mediaId: number,
    input: UpdateLibraryInput
): Promise<LibraryItem> {

    return apiRequest<LibraryItem>(
        `/library/${mediaId}`,
        {
            method: "PATCH",
            body: JSON.stringify(input)
        }
    );
}

export function removeFromLibrary(
    mediaId: number
): Promise<void> {

    return apiRequest<void>(
        `/library/${mediaId}`,
        {
            method: "DELETE"
        }
    );
}

export async function addTmdbToLibrary(
    type: "movie" | "tv",
    id: number
): Promise<LibraryItem> {

    const media = await apiRequest<MediaItem>(
        "/import/tmdb",
        {
            method: "POST",
            body: JSON.stringify({
                type,
                id
            })
        }
    );

    return addToLibrary(media.id);
}