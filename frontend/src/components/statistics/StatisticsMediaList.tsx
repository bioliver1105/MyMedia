import { Link } from "react-router-dom";

import {
    Film,
    Star,
    Heart,
    ChevronRight
} from "lucide-react";

import type {
    StatisticsMediaItem
} from "../../types/statistics.types";

interface StatisticsMediaListProps {
    title: string;
    items: StatisticsMediaItem[];
    emptyMessage: string;
}

export default function StatisticsMediaList({
    title,
    items,
    emptyMessage
}: StatisticsMediaListProps) {

    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <h2 className="mb-5 text-lg font-semibold text-white">
                {title}
            </h2>

            {items.length === 0 ? (

                <div className="py-10 text-center text-sm text-zinc-500">
                    {emptyMessage}
                </div>

            ) : (

                <div className="space-y-2">

                    {items.map(item => (

                        <Link
                            key={item.media_id}
                            to={`/media/${item.media_id}`}
                            className="flex items-center gap-4 rounded-xl p-3 transition hover:bg-zinc-800"
                        >

                            <div className="flex h-20 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-zinc-800">

                                {item.poster_url ? (
                                    <img
                                        src={item.poster_url}
                                        alt={item.title}
                                        loading="lazy"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <Film className="text-zinc-500" />
                                )}

                            </div>

                            <div className="min-w-0 flex-1">

                                <h3 className="truncate font-medium text-white">
                                    {item.title}
                                </h3>

                                <p className="mt-1 text-xs capitalize text-zinc-400">
                                    {item.media_type === "tv"
                                        ? "TV Show"
                                        : item.media_type}

                                    {item.release_date &&
                                        ` · ${item.release_date.slice(0, 4)}`}
                                </p>

                                <p className="mt-1 text-xs capitalize text-violet-400">
                                    {item.status.replaceAll("_", " ")}
                                </p>

                            </div>

                            {item.rating !== null && (
                                <div className="flex items-center gap-1 text-sm text-yellow-400">
                                    <Star size={15} />
                                    {item.rating}
                                </div>
                            )}

                            {item.is_favourite && (
                                <Heart
                                    size={16}
                                    className="fill-pink-500 text-pink-500"
                                />
                            )}

                            <ChevronRight
                                size={16}
                                className="text-zinc-500"
                            />

                        </Link>

                    ))}

                </div>

            )}

        </section>
    );
}