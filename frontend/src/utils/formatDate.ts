export function getReleaseYear(
    releaseDate: string | null
): string {
    if (!releaseDate) {
        return "Unknown year";
    }

    const date = new Date(releaseDate);

    if (Number.isNaN(date.getTime())) {
        return "unknown year";
    }

    return String(date.getUTCFullYear());
}