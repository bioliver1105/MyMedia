import { useState } from "react";
import { Link } from "react-router-dom";

import {
    Film,
    Tv,
    BookOpen,
    Music,
    Gamepad2
} from "lucide-react";

import type {
    MediaItem,
    MediaType
} from "../../types/media.types";

import { getReleaseYear } from "../../utils/formatDate";

interface MediaCardProps {
    media: MediaItem;
}

const mediaIcons = {
    movie: Film,
    tv: Tv,
    book: BookOpen,
    music: Music,
    game: Gamepad2
};

const mediaLabels: Record<MediaType, string> = {
    movie: "Movie",
    tv: "TV Show",
    book: "Book",
    music: "Music",
    game: "Game"
};

function MediaCard({ media }: MediaCardProps) {

    const Icon = mediaIcons[media.media_type];

    const [failedPoster, setFailedPoster] =
        useState<string | null>(null);

    const hasPoster =
        media.poster_url !== null &&
        media.poster_url !== failedPoster;

    return (

        <Link
            to={`/media/${media.id}`}
            aria-label={`View details for ${media.title}`}
            className="block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-violet-500"
        >

            <article className="group h-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/50">

                <div className="relative aspect-[2/3] overflow-hidden bg-zinc-800">

                    {hasPoster ? (

                        <img
                            src={media.poster_url ?? undefined}
                            alt={`${media.title} poster`}
                            loading="lazy"
                            onError={() =>
                                setFailedPoster(media.poster_url)
                            }
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />

                    ) : (

                        <div className="flex h-full flex-col items-center justify-center bg-linear-to-br from-zinc-800 to-violet-950 p-4">

                            <Icon
                                size={48}
                                className="text-violet-400/60"
                            />

                            <p className="mt-3 text-center text-sm text-zinc-400">
                                {media.title}
                            </p>

                        </div>

                    )}

                    <span className="absolute left-3 top-3 rounded-lg bg-black/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                        {mediaLabels[media.media_type]}
                    </span>

                </div>

                <div className="p-4">

                    <h3
                        title={media.title}
                        className="truncate font-semibold text-white transition-colors group-hover:text-violet-400"
                    >
                        {media.title}
                    </h3>

                    <p className="mt-1 text-sm text-zinc-400">
                        {getReleaseYear(media.release_date)}
                        {" · "}
                        {mediaLabels[media.media_type]}
                    </p>

                </div>

            </article>

        </Link>

    );
}

export default MediaCard;