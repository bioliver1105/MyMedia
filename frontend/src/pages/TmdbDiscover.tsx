import { useEffect, useState } from "react";

import {
    Search,
    Film,
    Tv,
    LoaderCircle,
    AlertCircle,
    ChevronLeft,
    ChevronRight
} from "lucide-react";

import TmdbMediaGrid from "../components/media/TmdbMediaGrid";

import { useDebounce } from "../hooks/useDebounce";

import {
    searchTmdb,
    getPopularTmdb
} from "../services/tmdb.service";

import type {
    ExternalMediaItem,
    TmdbMediaType,
    TmdbPagination
} from "../types/tmdb.types";

function TmdbDiscover() {

    const [search, setSearch] = useState("");

    const debouncedSearch = useDebounce(search, 300);

    const [type, setType] =
        useState<TmdbMediaType>("movie");

    const [page, setPage] = useState(1);

    const [media, setMedia] =
        useState<ExternalMediaItem[]>([]);

    const [pagination, setPagination] =
        useState<TmdbPagination | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {

        if (search !== debouncedSearch) {
            return;
        }

        const controller = new AbortController();

        const fetchMedia = async () => {

            try {

                setLoading(true);
                setError(null);

                const query = debouncedSearch.trim();

                const result = query
                    ? await searchTmdb(
                        query,
                        type,
                        page,
                        controller.signal
                    )
                    : await getPopularTmdb(
                        type,
                        page,
                        controller.signal
                    );

                if (!controller.signal.aborted) {

                    setMedia(result.data);

                    setPagination(result.pagination);

                }

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load media"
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

    }, [
        search,
        debouncedSearch,
        type,
        page,
        retryCount
    ]);

    return (

        <div className="space-y-6">

            <div className="flex flex-col gap-4 lg:flex-row">

                <div className="relative flex-1">

                    <Search
                        size={20}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                    />

                    <input
                        type="search"
                        value={search}
                        maxLength={200}
                        aria-label="Search TMDB"
                        placeholder="Search movies and TV shows..."
                        onChange={(event) => {
                            setSearch(event.target.value);
                            setPage(1);
                        }}
                        className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-3 pl-12 pr-4 text-white outline-none placeholder:text-zinc-500 focus:border-violet-500"
                    />

                </div>

                <div className="flex gap-2">

                    <button
                        aria-pressed={type === "movie"}
                        onClick={() => {
                            setType("movie");
                            setPage(1);
                        }}
                        className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition ${
                            type === "movie"
                                ? "bg-violet-600 text-white"
                                : "border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white"
                        }`}
                    >

                        <Film size={18} />

                        Movies

                    </button>

                    <button
                        aria-pressed={type === "tv"}
                        onClick={() => {
                            setType("tv");
                            setPage(1);
                        }}
                        className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition ${
                            type === "tv"
                                ? "bg-violet-600 text-white"
                                : "border border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-white"
                        }`}
                    >

                        <Tv size={18} />

                        TV Shows

                    </button>

                </div>

            </div>

            {loading || search !== debouncedSearch ? (

                <div className="flex flex-col items-center justify-center py-24">

                    <LoaderCircle
                        className="h-10 w-10 animate-spin text-violet-500"
                    />

                    <p className="mt-4 text-zinc-400">
                        Loading media from TMDB...
                    </p>

                </div>

            ) : error ? (

                <div className="flex flex-col items-center justify-center rounded-xl border border-red-500/20 bg-red-500/5 py-16">

                    <AlertCircle
                        className="h-10 w-10 text-red-400"
                    />

                    <h2 className="mt-4 text-lg font-semibold text-white">
                        Unable to load media
                    </h2>

                    <p className="mt-2 text-sm text-zinc-400">
                        {error}
                    </p>

                    <button
                        onClick={() =>
                            setRetryCount(count => count + 1)
                        }
                        className="mt-6 rounded-lg bg-violet-600 px-5 py-2 text-white hover:bg-violet-500"
                    >
                        Try again
                    </button>

                </div>

            ) : (

                <>

                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <h2 className="text-xl font-semibold text-white">

                            {debouncedSearch.trim()
                                ? `Results for "${debouncedSearch.trim()}"`
                                : type === "movie"
                                    ? "Popular Movies"
                                    : "Popular TV Shows"}

                        </h2>

                        <p className="text-sm text-zinc-400">

                            {pagination?.total.toLocaleString() ?? 0}
                            {" results"}

                        </p>

                    </div>

                    <TmdbMediaGrid media={media} />

                    {pagination && pagination.totalPages > 1 && (

                        <div className="flex flex-wrap items-center justify-center gap-4 py-6">

                            <button
                                disabled={!pagination.hasPreviousPage}
                                onClick={() =>
                                    setPage(current => current - 1)
                                }
                                className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-white hover:border-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                            >

                                <ChevronLeft size={18} />

                                Previous

                            </button>

                            <span className="text-sm text-zinc-400">

                                Page {page} of {pagination.totalPages}

                            </span>

                            <button
                                disabled={!pagination.hasNextPage}
                                onClick={() =>
                                    setPage(current => current + 1)
                                }
                                className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-white hover:border-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
                            >

                                Next

                                <ChevronRight size={18} />

                            </button>

                        </div>

                    )}

                </>

            )}

            <footer className="border-t border-zinc-800 pt-5 text-center text-xs text-zinc-500">

                <p>
                    This product uses the TMDB API but is not endorsed or certified by TMDB.
                </p>

                <a
                    href="https://www.themoviedb.org/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-violet-400 hover:underline"
                >
                    The Movie Database
                </a>

            </footer>

        </div>

    );
}

export default TmdbDiscover;