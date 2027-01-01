import { Search } from "lucide-react";

import type {
    MediaType,
    MediaSort,
    SortOrder
} from "../../types/media.types";

interface MediaFiltersProps {
    search: string;
    type: MediaType | "all";
    sort: MediaSort;
    order: SortOrder;

    onSearchChange: (value: string) => void;
    onTypeChange: (value: MediaType | "all") => void;
    onSortChange: (value: MediaSort) => void;
    onOrderChange: (value: SortOrder) => void;
}

const mediaTypes: {
    value: MediaType | "all";
    label: string;
}[] = [
    { value: "all", label: "All" },
    { value: "movie", label: "Movies" },
    { value: "tv", label: "TV Shows" },
    { value: "book", label: "Books" },
    { value: "music", label: "Music" },
    { value: "game", label: "Games" }
];

function MediaFilters({
    search,
    type,
    sort,
    order,
    onSearchChange,
    onTypeChange,
    onSortChange,
    onOrderChange
}: MediaFiltersProps) {
    return (
        <div className="space-y-4">

            {/* Search bar */}
            <div className="relative">
                <Search
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                />

                <input
                    type="search"
                    aria-label="Search media"
                    placeholder="Search media..."
                    value={search}
                    onChange={(event) =>
                        onSearchChange(event.target.value)
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-3 pl-12 pr-4 text-white outline-none transition placeholder:text-zinc-500 focus:border-violet-500"
                />
            </div>

            {/* Media type filters */}
            <div className="flex flex-wrap gap-2">
                {mediaTypes.map((item) => (
                    <button
                        key={item.value}
                        type="button"
                        aria-pressed={type === item.value}
                        onClick={() =>
                            onTypeChange(item.value)
                        }
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                            type === item.value
                                ? "bg-violet-600 text-white"
                                : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white"
                        }`}
                    >
                        {item.label}
                    </button>
                ))}
            </div>

            {/* Sorting controls */}
            <div className="flex flex-wrap gap-3">
                <select
                    aria-label="Sort by"
                    value={sort}
                    onChange={(event) =>
                        onSortChange(
                            event.target.value as MediaSort
                        )
                    }
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-zinc-300 outline-none focus:border-violet-500"
                >
                    <option value="id">Default</option>
                    <option value="title">Title</option>
                    <option value="release_date">
                        Release Date
                    </option>
                    <option value="created_at">
                        Date Added
                    </option>
                </select>

                <select
                    aria-label="Sorting order"
                    value={order}
                    onChange={(event) =>
                        onOrderChange(
                            event.target.value as SortOrder
                        )
                    }
                    className="rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-zinc-300 outline-none focus:border-violet-500"
                >
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                </select>
            </div>
        </div>
    );
}

export default MediaFilters;