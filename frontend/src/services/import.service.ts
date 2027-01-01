import { apiRequest } from "./api";

import type {
    MediaItem
} from "../types/media.types";

import type {
    TmdbMediaType
} from "../types/tmdb.types";

export async function importTmdbMedia(
    type: TmdbMediaType,
    id: number
): Promise<MediaItem> {

    return apiRequest<MediaItem>(
        "/import/tmdb",
        {
            method: "POST",

            body: JSON.stringify({
                type,
                id
            })
        }
    );
}