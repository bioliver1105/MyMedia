import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    Activity as ActivityIcon,
    Plus,
    Play,
    CheckCircle2,
    RotateCcw,
    MessageSquare,
    XCircle,
    Trash2,
    RefreshCw,
    Star,
    Heart,
    HeartOff,
    FolderPlus,
    FolderPen,
    FolderMinus,
    Search,
    LoaderCircle,
    AlertCircle,
    Clock,
    ArrowRight
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import {
    getActivityHistory
} from "../services/activity.service";

import {
    ACTIVITY_LABELS
} from "../types/activity.types";

import type {
    ActivityItem,
    ActivityType
} from "../types/activity.types";

import type {
    PaginationMetadata
} from "../types/media.types";

import { useDebounce } from "../hooks/useDebounce";

import Pagination from "../components/ui/Pagination";

const PAGE_SIZE = 20;

const ACTIVITY_ICONS: Record<ActivityType, LucideIcon> = {
    added: Plus,
    started: Play,
    completed: CheckCircle2,
    rewatched: RotateCcw,
    reviewed: MessageSquare,
    dropped: XCircle,
    removed: Trash2,
    status_changed: RefreshCw,
    rating_changed: Star,
    favourite_added: Heart,
    favourite_removed: HeartOff,
    collection_created: FolderPlus,
    collection_updated: FolderPen,
    collection_deleted: FolderMinus,
    collection_item_added: FolderPlus,
    collection_item_removed: FolderMinus
};

const ACTIVITY_COLORS: Record<ActivityType, string> = {
    added: "text-violet-400 bg-violet-500/10",
    started: "text-blue-400 bg-blue-500/10",
    completed: "text-emerald-400 bg-emerald-500/10",
    rewatched: "text-blue-400 bg-blue-500/10",
    reviewed: "text-violet-400 bg-violet-500/10",
    dropped: "text-red-400 bg-red-500/10",
    removed: "text-red-400 bg-red-500/10",
    status_changed: "text-blue-400 bg-blue-500/10",
    rating_changed: "text-yellow-400 bg-yellow-500/10",
    favourite_added: "text-pink-400 bg-pink-500/10",
    favourite_removed: "text-pink-400 bg-pink-500/10",
    collection_created: "text-violet-400 bg-violet-500/10",
    collection_updated: "text-blue-400 bg-blue-500/10",
    collection_deleted: "text-red-400 bg-red-500/10",
    collection_item_added: "text-violet-400 bg-violet-500/10",
    collection_item_removed: "text-orange-400 bg-orange-500/10"
};

function formatStatus(value: unknown): string {

    if (typeof value !== "string") {
        return "Unknown";
    }

    return value
        .replaceAll("_", " ")
        .replace(/\b\w/g, char => char.toUpperCase());
}

function formatRating(value: unknown): string {

    return typeof value === "number"
        ? `${value}/10`
        : "Not rated";
}

function formatDate(value: string): string {

    return new Date(value).toLocaleDateString(
        "en-NZ",
        {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

function formatTime(value: string): string {

    return new Date(value).toLocaleTimeString(
        "en-NZ",
        {
            hour: "numeric",
            minute: "2-digit"
        }
    );
}

function getDescription(item: ActivityItem): string {

    const title =
        item.media_title || "Unknown media";

    const collection =
        item.collection_name || "Unknown collection";

    switch (item.activity_type) {

        case "added":
            return `Added ${title} to your library`;

        case "started":
            return `Started ${title}`;

        case "completed":
            return `Completed ${title}`;

        case "rewatched":
            return `Rewatched ${title}`;

        case "reviewed":
            return `Reviewed ${title}`;

        case "dropped":
            return `Dropped ${title}`;

        case "removed":
            return `Removed ${title} from your library`;

        case "status_changed":
            return `Updated status for ${title}`;

        case "rating_changed":
            return `Updated rating for ${title}`;

        case "favourite_added":
            return `Added ${title} to Favourites`;

        case "favourite_removed":
            return `Removed ${title} from Favourites`;

        case "collection_created":
            return `Created ${collection}`;

        case "collection_updated":
            return `Updated ${collection}`;

        case "collection_deleted":
            return `Deleted ${collection}`;

        case "collection_item_added":
            return `Added ${title} to ${collection}`;

        case "collection_item_removed":
            return `Removed ${title} from ${collection}`;

        default:
            return "Recorded an activity";
    }
}

function getDetails(item: ActivityItem): string | null {

    const details = item.details ?? {};

    if (item.activity_type === "rating_changed") {

        return `${formatRating(details.old_rating)} → ${formatRating(details.new_rating)}`;
    }

    if (
        "old_status" in details &&
        "new_status" in details
    ) {

        return `${formatStatus(details.old_status)} → ${formatStatus(details.new_status)}`;
    }

    if (
        item.activity_type === "collection_updated"
    ) {

        const changes: string[] = [];

        if (
            typeof details.old_name === "string" &&
            typeof details.new_name === "string" &&
            details.old_name !== details.new_name
        ) {
            changes.push(
                `${details.old_name} → ${details.new_name}`
            );
        }

        if (details.description_changed === true) {
            changes.push("Description updated");
        }

        if (details.visibility_changed === true) {
            changes.push("Visibility updated");
        }

        return changes.join(" · ") || null;
    }

    if (item.duration_minutes !== null) {

        return `${item.duration_minutes} minutes`;
    }

    return null;
}

function ActivityRow({
    item
}: {
    item: ActivityItem
}) {

    const Icon =
        ACTIVITY_ICONS[item.activity_type] ||
        ActivityIcon;

    const color =
        ACTIVITY_COLORS[item.activity_type] ||
        "text-zinc-400 bg-zinc-800";

    const details = getDetails(item);

    return (

        <div className="flex gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-4 transition hover:border-zinc-700">

            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}>

                <Icon size={21} />

            </div>

            <div className="min-w-0 flex-1">

                <p className="break-words font-medium text-white">

                    {getDescription(item)}

                </p>

                {details && (

                    <p className="mt-1 break-words text-sm text-zinc-400">

                        {details}

                    </p>

                )}

                <div className="mt-2 flex flex-wrap items-center gap-3">

                    <span className="text-xs text-zinc-500">

                        {ACTIVITY_LABELS[item.activity_type]}

                    </span>

                    {item.media_id !== null && (

                        <Link
                            to={`/media/${item.media_id}`}
                            className="flex items-center gap-1 text-xs text-violet-400 hover:text-violet-300"
                        >

                            View media

                            <ArrowRight size={12} />

                        </Link>

                    )}

                </div>

            </div>

            <div className="flex shrink-0 items-start gap-1 pt-1 text-xs text-zinc-500">

                <Clock size={13} />

                {formatTime(item.activity_date)}

            </div>

        </div>

    );
}

export default function Activity() {

    const [items, setItems] =
        useState<ActivityItem[]>([]);

    const [pagination, setPagination] =
        useState<PaginationMetadata | null>(null);

    const [search, setSearch] =
        useState("");

    const [type, setType] =
        useState<ActivityType | "all">("all");

    const [page, setPage] =
        useState(1);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [refreshCount, setRefreshCount] =
        useState(0);

    const debouncedSearch =
        useDebounce(search, 350);

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError(null);

        getActivityHistory(
            {
                type: type === "all"
                    ? undefined
                    : type,

                search: debouncedSearch.trim(),

                page,

                limit: PAGE_SIZE
            },
            controller.signal
        )
            .then(result => {

                if (!controller.signal.aborted) {

                    setItems(result.data);

                    setPagination(
                        result.pagination
                    );

                    const lastPage = Math.max(
                        1,
                        result.pagination.totalPages
                    );

                    if (page > lastPage) {
                        setPage(lastPage);
                    }

                }

            })
            .catch(error => {

                if (!controller.signal.aborted) {

                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load activity"
                    );

                }

            })
            .finally(() => {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            });

        return () => controller.abort();

    }, [
        debouncedSearch,
        type,
        page,
        refreshCount
    ]);

    const groupedItems = items.reduce<
        Record<string, ActivityItem[]>
    >((groups, item) => {

        const date = formatDate(
            item.activity_date
        );

        if (!groups[date]) {
            groups[date] = [];
        }

        groups[date].push(item);

        return groups;

    }, {});

    return (

        <div className="space-y-8">

            <header className="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <h1 className="text-3xl font-bold text-white">

                        Activity

                    </h1>

                    <p className="mt-2 text-zinc-400">

                        A timeline of your entertainment journey.

                    </p>

                </div>

                <button
                    onClick={() =>
                        setRefreshCount(value => value + 1)
                    }
                    disabled={loading}
                    className="flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm text-zinc-300 transition hover:bg-zinc-800 disabled:opacity-50"
                >

                    <RefreshCw
                        size={16}
                        className={loading ? "animate-spin" : ""}
                    />

                    Refresh

                </button>

            </header>

            <section className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:flex-row">

                <div className="relative flex-1">

                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                    />

                    <input
                        value={search}
                        maxLength={200}
                        onChange={event => {

                            setSearch(event.target.value);
                            setPage(1);

                        }}
                        placeholder="Search activity..."
                        aria-label="Search activity"
                        className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-3 pl-10 pr-4 text-sm text-white outline-none focus:border-violet-500"
                    />

                </div>

                <select
                    value={type}
                    aria-label="Filter activity type"
                    onChange={event => {

                        setType(
                            event.target.value as ActivityType | "all"
                        );

                        setPage(1);

                    }}
                    className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-300 outline-none focus:border-violet-500"
                >

                    <option value="all">

                        All Activities

                    </option>

                    {Object.entries(ACTIVITY_LABELS).map(
                        ([value, label]) => (

                            <option
                                key={value}
                                value={value}
                            >

                                {label}

                            </option>

                        )
                    )}

                </select>

            </section>

            {loading ? (

                <div className="flex min-h-64 items-center justify-center">

                    <LoaderCircle
                        size={28}
                        className="animate-spin text-violet-500"
                    />

                </div>

            ) : error ? (

                <div className="flex min-h-64 flex-col items-center justify-center gap-4">

                    <AlertCircle
                        size={32}
                        className="text-red-400"
                    />

                    <p className="text-zinc-400">

                        {error}

                    </p>

                    <button
                        onClick={() =>
                            setRefreshCount(value => value + 1)
                        }
                        className="rounded-xl bg-violet-600 px-4 py-2 text-white hover:bg-violet-500"
                    >

                        Try Again

                    </button>

                </div>

            ) : items.length === 0 ? (

                <div className="flex min-h-72 flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">

                    <ActivityIcon
                        size={48}
                        className="mb-4 text-zinc-600"
                    />

                    <h2 className="text-lg font-semibold text-white">

                        No activity found

                    </h2>

                    <p className="mt-2 text-sm text-zinc-500">

                        {search || type !== "all"
                            ? "Try changing your search or filters."
                            : "Your library and collection activity will appear here."}

                    </p>

                    {search || type !== "all" ? (

                        <button
                            onClick={() => {

                                setSearch("");
                                setType("all");
                                setPage(1);

                            }}
                            className="mt-5 rounded-xl bg-violet-600 px-5 py-2 text-sm text-white"
                        >

                            Clear Filters

                        </button>

                    ) : (

                        <Link
                            to="/discover"
                            className="mt-5 rounded-xl bg-violet-600 px-5 py-2 text-sm text-white"
                        >

                            Discover Media

                        </Link>

                    )}

                </div>

            ) : (

                <div className="space-y-8">

                    <p className="text-sm text-zinc-500">

                        {pagination?.total ?? items.length} activity records

                    </p>

                    {Object.entries(groupedItems).map(
                        ([date, activities]) => (

                            <section
                                key={date}
                                className="space-y-3"
                            >

                                <h2 className="mb-4 text-sm font-semibold text-zinc-400">

                                    {date}

                                </h2>

                                {activities.map(item => (

                                    <ActivityRow
                                        key={item.id}
                                        item={item}
                                    />

                                ))}

                            </section>

                        )
                    )}

                    {pagination &&
                        pagination.totalPages > 1 && (

                            <Pagination
                                page={page}
                                totalPages={pagination.totalPages}
                                total={pagination.total}
                                limit={PAGE_SIZE}
                                isLoading={loading}
                                onPageChange={setPage}
                            />

                        )}

                </div>

            )}

        </div>

    );
}