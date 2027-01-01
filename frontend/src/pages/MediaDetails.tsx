import { useEffect, useState } from "react";

import {
    useParams,
    Link
} from "react-router-dom";

import {
    ArrowLeft,
    LoaderCircle,
    AlertCircle,
    Film
} from "lucide-react";

import LibraryControls from "../components/media/LibraryControls";

import { getMediaById } from "../services/media.service";

import type { MediaItem } from "../types/media.types";

function MediaDetails() {

    const { id } = useParams<{ id: string }>();

    const [media, setMedia] =
        useState<MediaItem | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {

        let cancelled = false;

        const fetchMedia = async () => {

            const mediaId = Number(id);

            if (
                !Number.isSafeInteger(mediaId) ||
                mediaId <= 0
            ) {
                setError("Invalid media ID");
                setLoading(false);
                return;
            }

            try {

                setLoading(true);
                setError(null);
                setMedia(null);

                const result = await getMediaById(mediaId);

                if (!cancelled) {
                    setMedia(result);
                }

            } catch (error) {

                if (!cancelled) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load media"
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }

            }

        };

        void fetchMedia();

        return () => {
            cancelled = true;
        };

    }, [id]);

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

    return (

        <div className="space-y-8">

            <Link
                to="/discover"
                className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-white"
            >
                <ArrowLeft size={18} />
                Back to Discover
            </Link>

            <div className="grid gap-8 md:grid-cols-[260px_1fr]">

                <div className="aspect-[2/3] overflow-hidden rounded-xl border border-zinc-800 bg-gradient-to-br from-violet-950 to-zinc-900">

                    {media.poster_url ? (

                        <img
                            src={media.poster_url}
                            alt={media.title}
                            className="h-full w-full object-cover"
                        />

                    ) : (

                        <div className="flex h-full items-center justify-center">

                            <Film
                                className="h-16 w-16 text-violet-400"
                            />

                        </div>

                    )}

                </div>

                <div className="space-y-6">

                    <div>

                        <h1 className="text-4xl font-bold text-white">
                            {media.title}
                        </h1>

                        <p className="mt-3 capitalize text-zinc-400">
                            {media.media_type}
                        </p>

                    </div>

                    <div>

                        <h2 className="mb-3 text-xl font-semibold text-white">
                            Overview
                        </h2>

                        <p className="leading-relaxed text-zinc-400">
                            {media.description ||
                                "No description available."}
                        </p>

                    </div>

                    <div className="space-y-3 rounded-xl border border-zinc-800 bg-zinc-900 p-5">

                        <h2 className="text-lg font-semibold text-white">
                            Media information
                        </h2>

                        <div className="flex justify-between gap-4">

                            <span className="text-zinc-400">
                                Release date
                            </span>

                            <span className="text-white">
                                {media.release_date
                                    ? media.release_date.split("T")[0]
                                    : "Unknown"}
                            </span>

                        </div>

                        <div className="flex justify-between gap-4">

                            <span className="text-zinc-400">
                                Media type
                            </span>

                            <span className="capitalize text-white">
                                {media.media_type}
                            </span>

                        </div>

                    </div>

                    <LibraryControls
                        key={media.id}
                        mediaId={media.id}
                    />

                </div>

            </div>

        </div>

    );
}

export default MediaDetails;