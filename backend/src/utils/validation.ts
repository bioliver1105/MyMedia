import type {
    MediaType,
    MediaSort,
    SortOrder
} from "../types/media.types";

export const isValidMediaId = (
    value: unknown
): value is number => {
    return (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value > 0 &&
        value <= 2147483647
    );
};

export const isValidTitle = (
    value: unknown
): value is string => {
    return (
        typeof value === "string" &&
        value.trim().length > 0 &&
        value.trim().length <= 255
    );
};

export const isMediaType = (
    value: unknown
): value is MediaType => {
    return (
        typeof value === "string" &&
        ["movie", "tv", "book", "music", "game"].includes(value)
    );
};

export const isMediaSort = (
    value: unknown
): value is MediaSort => {
    return (
        typeof value === "string" &&
        ["id", "title", "release_date", "created_at"].includes(value)
    );
};

export const isSortOrder = (
    value: unknown
): value is SortOrder => {
    return value === "asc" || value === "desc";
};

export const isValidDescription = (
    value: unknown
): value is string | null => {
    return value === null || typeof value === "string";
};

export const isValidReleaseDate = (
    value: unknown
): value is string => {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const date = new Date(value);

    return (
        Number.isFinite(date.getTime()) &&
        date.toISOString().slice(0, 10) === value &&
        !value.startsWith("0000")
    );
};