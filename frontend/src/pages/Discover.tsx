import { useEffect, useState } from "react";

import {
    LoaderCircle,
    AlertCircle,
    Globe,
    Database
} from "lucide-react";

import Pagination from "../components/ui/Pagination";
import MediaFilters from "../components/media/MediaFilters";
import MediaGrid from "../components/media/MediaGrid";

import TmdbDiscover from "./TmdbDiscover";

import { useDebounce } from "../hooks/useDebounce";
import { getAllMedia } from "../services/media.service";

import type {
    MediaItem,
    MediaType,
    MediaSort,
    SortOrder,
    PaginationMetadata
} from "../types/media.types";

const PAGE_SIZE = 20;

function LocalCatalogue() {

    const [page, setPage] = useState(1);

    const [pagination, setPagination] =
        useState<PaginationMetadata | null>(null);

    const [media, setMedia] =
        useState<MediaItem[]>([]);

    const [search, setSearch] = useState("");

    const debouncedSearch = useDebounce(search, 300);

    const [type, setType] =
        useState<MediaType | "all">("all");

    const [sort, setSort] =
        useState<MediaSort>("id");

    const [order, setOrder] =
        useState<SortOrder>("asc");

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

                const result = await getAllMedia(
                    {
                        type: type === "all"
                            ? undefined
                            : type,

                        search:
                            debouncedSearch.trim() || undefined,

                        sort,
                        order,
                        page,
                        limit: PAGE_SIZE
                    },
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
        sort,
        order,
        page,
        retryCount
    ]);

    return (

        <div className="space-y-6">

            <MediaFilters
                search={search}

                onSearchChange={(value) => {
                    setSearch(value);
                    setPage(1);
                }}

                type={type}

                onTypeChange={(value) => {
                    setType(value);
                    setPage(1);
                }}

                sort={sort}

                onSortChange={(value) => {
                    setSort(value);
                    setPage(1);
                }}

                order={order}

                onOrderChange={(value) => {
                    setOrder(value);
                    setPage(1);
                }}
            />

            {loading || search !== debouncedSearch ? (

                <div className="flex flex-col items-center justify-center py-24">

                    <LoaderCircle
                        className="h-10 w-10 animate-spin text-violet-500"
                    />

                    <p className="mt-4 text-zinc-400">
                        Loading media...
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
                        className="mt-6 rounded-lg bg-violet-600 px-5 py-2 text-sm font-medium text-white hover:bg-violet-500"
                    >

                        Try again

                    </button>

                </div>

            ) : (

                <>

                    <p className="text-sm text-zinc-400">

                        {pagination?.total ?? 0} media items found

                    </p>

                    <MediaGrid media={media} />

                    {pagination && (

                        <Pagination
                            page={page}
                            totalPages={pagination.totalPages}
                            total={pagination.total}
                            limit={pagination.limit}
                            isLoading={loading}
                            onPageChange={setPage}
                        />

                    )}

                </>

            )}

        </div>

    );
}

function Discover() {

    const [source, setSource] =
        useState<"tmdb" | "local">("tmdb");

    return (

        <div className="space-y-6">

            <div>

                <h1 className="text-3xl font-bold text-white">
                    Discover
                </h1>

                <p className="mt-2 text-zinc-400">
                    Explore movies, TV shows and your media catalogue.
                </p>

            </div>

            <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-4">

                <button
                    aria-pressed={source === "tmdb"}
                    onClick={() => setSource("tmdb")}
                    className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition ${
                        source === "tmdb"
                            ? "bg-violet-600 text-white"
                            : "bg-zinc-900 text-zinc-400 hover:text-white"
                    }`}
                >

                    <Globe size={18} />

                    Explore TMDB

                </button>

                <button
                    aria-pressed={source === "local"}
                    onClick={() => setSource("local")}
                    className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium transition ${
                        source === "local"
                            ? "bg-violet-600 text-white"
                            : "bg-zinc-900 text-zinc-400 hover:text-white"
                    }`}
                >

                    <Database size={18} />

                    Local Catalogue

                </button>

            </div>

            {source === "tmdb"
                ? <TmdbDiscover />
                : <LocalCatalogue />}

        </div>

    );
}

export default Discover;