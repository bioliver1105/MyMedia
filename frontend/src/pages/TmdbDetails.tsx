import { useEffect, useState } from "react";

import ImportMediaButton from "../components/media/ImportMediaButton";
import TmdbLibraryButton from "../components/media/TmdbLibraryButton";

import {
    useParams,
    Link
} from "react-router-dom";

import {
    ArrowLeft,
    Film,
    Tv,
    Star,
    CalendarDays,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import { getTmdbDetails } from "../services/tmdb.service";

import type {
    ExternalMediaItem
} from "../types/tmdb.types";

function TmdbDetails() {

    const { type, id } = useParams<{
        type: string;
        id: string;
    }>();

    const [media, setMedia] =
        useState<ExternalMediaItem | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [failedPoster, setFailedPoster] =
        useState<string | null>(null);

    useEffect(() => {

        const controller = new AbortController();

        const fetchMedia = async () => {

            setLoading(true);
            setError(null);
            setMedia(null);

            const mediaId = Number(id);

            if (
                (type !== "movie" && type !== "tv") ||
                !Number.isSafeInteger(mediaId) ||
                mediaId <= 0
            ) {

                setError("Invalid media type or ID");

                setLoading(false);

                return;

            }

            try {

                const result = await getTmdbDetails(
                    type,
                    mediaId,
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setMedia(result);
                }

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load media details"
                );

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }

        };

        void fetchMedia();

        return () => {
            controller.abort();
        };

    }, [type, id]);

    if (loading) {

        return (

            <div className="flex flex-col items-center justify-center py-24">

                <LoaderCircle
                    className="h-10 w-10 animate-spin text-violet-500"
                />

                <p className="mt-4 text-zinc-400">
                    Loading media details...
                </p>

            </div>

        );
    }

    if (error || !media) {

        return (

            <div className="flex flex-col items-center justify-center py-24">

                <AlertCircle
                    className="h-10 w-10 text-red-400"
                />

                <h2 className="mt-4 text-xl font-semibold text-white">
                    Unable to load media
                </h2>

                <p className="mt-2 text-zinc-400">
                    {error ?? "Media not found"}
                </p>

                <Link
                    to="/discover"
                    className="mt-6 rounded-lg bg-violet-600 px-5 py-2 text-white hover:bg-violet-500"
                >
                    Back to Discover
                </Link>

            </div>

        );
    }

    const Icon = media.media_type === "movie"
        ? Film
        : Tv;

    const hasPoster =
        media.poster_url !== null &&
        media.poster_url !== failedPoster;

    return (

        <div className="space-y-8">

            <Link
                to="/discover"
                className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
            >

                <ArrowLeft size={18} />

                Back to Discover

            </Link>

            <div className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">

                {media.backdrop_url && (

                    <div
                        className="absolute inset-0 bg-cover bg-center opacity-20"
                        style={{
                            backgroundImage:
                                `url("${media.backdrop_url}")`
                        }}
                    />

                )}

                <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-zinc-950/80 to-zinc-950/30" />

                <div className="relative grid gap-8 p-6 md:grid-cols-[260px_1fr] md:p-10">

                    <div className="aspect-[2/3] overflow-hidden rounded-xl border border-zinc-700 bg-zinc-800">

                        {hasPoster ? (

                            <img
                                src={media.poster_url ?? undefined}
                                alt={media.title}
                                onError={() =>
                                    setFailedPoster(media.poster_url)
                                }
                                className="h-full w-full object-cover"
                            />

                        ) : (

                            <div className="flex h-full items-center justify-center">

                                <Icon
                                    size={64}
                                    className="text-violet-400"
                                />

                            </div>

                        )}

                    </div>

                    <div className="space-y-6">

                        <div>

                            <span className="rounded-lg bg-violet-500/20 px-3 py-1 text-sm text-violet-300">

                                {media.media_type === "movie"
                                    ? "Movie"
                                    : "TV Show"}

                            </span>

                            <h1 className="mt-4 text-4xl font-bold text-white md:text-5xl">

                                {media.title}

                            </h1>

                        </div>

                        <div className="flex flex-wrap items-center gap-5 text-sm text-zinc-300">

                            <div className="flex items-center gap-2">

                                <CalendarDays size={18} />

                                {media.release_date || "Unknown"}

                            </div>

                            {media.vote_count > 0 && (

                                <div className="flex items-center gap-2">

                                    <Star
                                        size={18}
                                        fill="currentColor"
                                        className="text-yellow-400"
                                    />

                                    {media.vote_average.toFixed(1)} / 10

                                    <span className="text-zinc-500">

                                        ({media.vote_count.toLocaleString()} votes)

                                    </span>

                                </div>

                            )}

                        </div>

                        <div>

                            <h2 className="mb-3 text-xl font-semibold text-white">

                                Overview

                            </h2>

                            <p className="leading-relaxed text-zinc-300">

                                {media.description ||
                                    "No description available."}

                            </p>

                        </div>

                        <div className="space-y-3 rounded-xl border border-zinc-700 bg-zinc-900/70 p-5">

                            <h2 className="font-semibold text-white">

                                Media information

                            </h2>

                            <div className="flex justify-between gap-4 text-sm">

                                <span className="text-zinc-400">
                                    Data source
                                </span>

                                <span className="text-white">
                                    TMDB
                                </span>

                            </div>

                            <div className="flex justify-between gap-4 text-sm">

                                <span className="text-zinc-400">
                                    External ID
                                </span>

                                <span className="text-white">

                                    {media.external_id}

                                </span>

                            </div>

                        </div>

                        <TmdbLibraryButton
                            key={media.external_id}
                            type={media.media_type}
                            id={Number(id)}
                        />

                        <ImportMediaButton
                            key={`import-${media.external_id}`}
                            type={media.media_type}
                            id={Number(id)}
                        />

                        <a
                            href={`https://www.themoviedb.org/${media.media_type}/${id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex rounded-lg bg-violet-600 px-5 py-3 text-sm font-medium text-white hover:bg-violet-500"
                        >

                            View on TMDB

                        </a>

                    </div>

                </div>

            </div>

            <p className="text-center text-xs text-zinc-500">

                This product uses the TMDB API but is not endorsed or certified by TMDB.

            </p>

        </div>

    );
}

export default TmdbDetails;