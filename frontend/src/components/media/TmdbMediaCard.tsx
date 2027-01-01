import { useState } from "react";
import { Link } from "react-router-dom";

import {
    Film,
    Tv,
    Star
} from "lucide-react";

import type {
    ExternalMediaItem
} from "../../types/tmdb.types";

import { getReleaseYear } from "../../utils/formatDate";

interface TmdbMediaCardProps {
    media: ExternalMediaItem;
}

function TmdbMediaCard({ media }: TmdbMediaCardProps) {

    const [failedPoster, setFailedPoster] =
        useState<string | null>(null);

    const Icon = media.media_type === "movie"
        ? Film
        : Tv;

    const mediaId = media.external_id.split(":")[1];

    const hasPoster =
        media.poster_url !== null &&
        media.poster_url !== failedPoster;

    return (

        <Link
            to={`/tmdb/${media.media_type}/${mediaId}`}
            aria-label={`View details for ${media.title}`}
            className="group block h-full overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/50"
        >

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

                    {media.media_type === "movie"
                        ? "Movie"
                        : "TV Show"}

                </span>

                {media.vote_count > 0 && (

                    <div className="absolute bottom-3 right-3 flex items-center gap-1 rounded-lg bg-black/80 px-2 py-1 text-xs font-medium text-yellow-400">

                        <Star
                            size={12}
                            fill="currentColor"
                        />

                        {media.vote_average.toFixed(1)}

                    </div>

                )}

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

                    {media.media_type === "movie"
                        ? "Movie"
                        : "TV Show"}

                </p>

            </div>

        </Link>

    );
}

export default TmdbMediaCard;