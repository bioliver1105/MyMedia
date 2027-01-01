import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    Heart,
    Search,
    Star,
    Film,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import Pagination from "../components/ui/Pagination";

import { useDebounce } from "../hooks/useDebounce";

import {
    getLibrary,
    updateLibraryItem
} from "../services/library.service";

import type {
    LibraryItem,
    LibraryQueryOptions
} from "../types/library.types";

import type {
    MediaType,
    PaginationMetadata
} from "../types/media.types";

const PAGE_SIZE = 20;

function Favourites() {

    const [items, setItems] =
        useState<LibraryItem[]>([]);

    const [pagination, setPagination] =
        useState<PaginationMetadata | null>(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [actionError, setActionError] =
        useState<string | null>(null);

    const [search, setSearch] = useState("");

    const debouncedSearch =
        useDebounce(search, 300);

    const [type, setType] =
        useState<MediaType | "all">("all");

    const [sort, setSort] =
        useState<NonNullable<LibraryQueryOptions["sort"]>>(
            "added_at"
        );

    const [order, setOrder] =
        useState<"asc" | "desc">("desc");

    const [page, setPage] = useState(1);

    const [refresh, setRefresh] = useState(0);

    const [busyId, setBusyId] =
        useState<number | null>(null);

    useEffect(() => {

        if (search !== debouncedSearch) {
            return;
        }

        const controller = new AbortController();

        async function loadFavourites() {

            setLoading(true);
            setError(null);

            try {

                const result = await getLibrary(
                    {
                        favourite: true,

                        search:
                            debouncedSearch.trim() || undefined,

                        type:
                            type === "all"
                                ? undefined
                                : type,

                        sort,
                        order,
                        page,
                        limit: PAGE_SIZE
                    },
                    controller.signal
                );

                if (controller.signal.aborted) {
                    return;
                }

                if (
                    page > 1 &&
                    page > result.pagination.totalPages
                ) {

                    setPage(
                        Math.max(
                            1,
                            result.pagination.totalPages
                        )
                    );

                    return;
                }

                setItems(result.data);
                setPagination(result.pagination);

            } catch (error) {

                if (!controller.signal.aborted) {

                    setError(
                        error instanceof Error
                            ? error.message
                            : "Unable to load favourites"
                    );

                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }
        }

        void loadFavourites();

        return () => controller.abort();

    }, [
        search,
        debouncedSearch,
        type,
        sort,
        order,
        page,
        refresh
    ]);

    async function handleRemoveFavourite(
        mediaId: number
    ) {

        setBusyId(mediaId);
        setActionError(null);

        try {

            await updateLibraryItem(
                mediaId,
                {
                    is_favourite: false
                }
            );

            setItems(current =>
                current.filter(
                    item => item.media_id !== mediaId
                )
            );

            setRefresh(value => value + 1);

        } catch (error) {

            setActionError(
                error instanceof Error
                    ? error.message
                    : "Unable to remove favourite"
            );

        } finally {

            setBusyId(null);

        }
    }

    const fieldClass =
        "rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-zinc-300 outline-none focus:border-violet-500";

    return (

        <div className="space-y-6">

            <div>

                <div className="flex items-center gap-3">

                    <Heart
                        size={30}
                        className="text-pink-400"
                    />

                    <h1 className="text-3xl font-bold text-white">
                        Favourites
                    </h1>

                </div>

                <p className="mt-2 text-zinc-400">
                    All the entertainment you love, in one place.
                </p>

            </div>

            <div className="relative">

                <Search
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                />

                <input
                    type="search"
                    aria-label="Search favourites"
                    placeholder="Search your favourites..."
                    value={search}
                    onChange={event => {

                        setSearch(event.target.value);
                        setPage(1);

                    }}
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-3 pl-12 pr-4 text-white outline-none focus:border-violet-500"
                />

            </div>

            <div className="flex flex-wrap gap-3">

                <select
                    aria-label="Media type"
                    value={type}
                    className={fieldClass}
                    onChange={event => {

                        setType(
                            event.target.value as MediaType | "all"
                        );

                        setPage(1);

                    }}
                >

                    <option value="all">All media</option>
                    <option value="movie">Movies</option>
                    <option value="tv">TV Shows</option>
                    <option value="book">Books</option>
                    <option value="music">Music</option>
                    <option value="game">Games</option>

                </select>

                <select
                    aria-label="Sort favourites"
                    value={sort}
                    className={fieldClass}
                    onChange={event => {

                        setSort(
                            event.target.value as NonNullable<
                                LibraryQueryOptions["sort"]
                            >
                        );

                        setPage(1);

                    }}
                >

                    <option value="added_at">Date added to library</option>
                    <option value="title">Title</option>
                    <option value="rating">Rating</option>
                    <option value="release_date">Release date</option>

                </select>

                <select
                    aria-label="Sort order"
                    value={order}
                    className={fieldClass}
                    onChange={event => {

                        setOrder(
                            event.target.value as "asc" | "desc"
                        );

                        setPage(1);

                    }}
                >

                    <option value="desc">Descending</option>
                    <option value="asc">Ascending</option>

                </select>

            </div>

            {actionError && (

                <p
                    role="alert"
                    className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400"
                >
                    {actionError}
                </p>

            )}

            {loading || search !== debouncedSearch ? (

                <div className="flex flex-col items-center py-24">

                    <LoaderCircle
                        size={40}
                        className="animate-spin text-violet-500"
                    />

                    <p className="mt-4 text-zinc-400">
                        Loading favourites...
                    </p>

                </div>

            ) : error ? (

                <div className="space-y-4 py-20 text-center">

                    <AlertCircle
                        size={40}
                        className="mx-auto text-red-400"
                    />

                    <p className="text-red-400">
                        {error}
                    </p>

                    <button
                        onClick={() =>
                            setRefresh(value => value + 1)
                        }
                        className="rounded-lg bg-violet-600 px-5 py-2 text-white"
                    >
                        Try again
                    </button>

                </div>

            ) : items.length === 0 ? (

                <div className="flex flex-col items-center rounded-xl border border-zinc-800 bg-zinc-900/50 px-6 py-24 text-center">

                    <Heart
                        size={56}
                        className="text-zinc-600"
                    />

                    <h2 className="mt-5 text-xl font-semibold text-white">
                        No favourites found
                    </h2>

                    <p className="mt-2 text-sm text-zinc-400">
                        Add media to your favourites or change your filters.
                    </p>

                    <Link
                        to="/library"
                        className="mt-6 rounded-lg bg-violet-600 px-5 py-3 text-sm font-medium text-white hover:bg-violet-500"
                    >
                        Go to My Library
                    </Link>

                </div>

            ) : (

                <>

                    <p className="text-sm text-zinc-400">

                        {pagination?.total ?? 0} favourites found

                    </p>

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">

                        {items.map(item => (

                            <article
                                key={item.id}
                                className="group relative overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition hover:border-violet-500/50"
                            >

                                <Link
                                    to={`/media/${item.media_id}`}
                                    className="block"
                                >

                                    <div className="relative aspect-[2/3] overflow-hidden bg-linear-to-br from-zinc-800 to-violet-950">

                                        {item.poster_url ? (

                                            <img
                                                src={item.poster_url}
                                                alt={item.title}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                                            />

                                        ) : (

                                            <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">

                                                <Film
                                                    size={40}
                                                    className="text-violet-400"
                                                />

                                                <span className="text-sm text-zinc-300">
                                                    {item.title}
                                                </span>

                                            </div>

                                        )}

                                    </div>

                                    <div className="space-y-2 p-4">

                                        <h2 className="truncate font-semibold text-white">

                                            {item.title}

                                        </h2>

                                        <p className="text-xs capitalize text-zinc-400">

                                            {item.media_type === "tv"
                                                ? "TV Show"
                                                : item.media_type}

                                            {" · "}

                                            {item.release_date?.slice(0, 4)
                                                || "Unknown"}

                                        </p>

                                        {item.rating !== null && (

                                            <div className="flex items-center gap-1 text-sm text-yellow-400">

                                                <Star
                                                    size={15}
                                                    fill="currentColor"
                                                />

                                                {item.rating}/10

                                            </div>

                                        )}

                                    </div>

                                </Link>

                                <button
                                    type="button"
                                    aria-label={`Remove ${item.title} from favourites`}
                                    title="Remove from favourites"
                                    disabled={busyId !== null}
                                    onClick={() =>
                                        void handleRemoveFavourite(
                                            item.media_id
                                        )
                                    }
                                    className="absolute right-3 top-3 rounded-full bg-black/70 p-3 text-pink-400 backdrop-blur-sm transition hover:bg-black hover:text-pink-300 disabled:opacity-50"
                                >

                                    {busyId === item.media_id ? (

                                        <LoaderCircle
                                            size={20}
                                            className="animate-spin"
                                        />

                                    ) : (

                                        <Heart
                                            size={20}
                                            fill="currentColor"
                                        />

                                    )}

                                </button>

                            </article>

                        ))}

                    </div>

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

export default Favourites;