import { Link } from "react-router-dom";

import {
    Library,
    CheckCircle2,
    Heart,
    Star,
    Compass,
    ArrowRight,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import { useStatistics } from "../hooks/useStatistics";

import StatCard from "../components/statistics/StatCard";

import StatisticsMediaList from "../components/statistics/StatisticsMediaList";

import {
    MonthlyActivityChart,
    StatusBreakdown
} from "../components/statistics/StatisticsCharts";

export default function Dashboard() {

    const {
        statistics,
        loading,
        error,
        retry
    } = useStatistics();

    if (loading) {
        return (
            <div className="flex min-h-80 items-center justify-center">
                <LoaderCircle className="animate-spin text-violet-500" />
            </div>
        );
    }

    if (error || !statistics) {
        return (
            <div className="flex min-h-80 flex-col items-center justify-center gap-4">

                <AlertCircle className="text-red-400" />

                <p className="text-zinc-400">
                    {error || "Unable to load dashboard"}
                </p>

                <button
                    onClick={retry}
                    className="rounded-lg bg-violet-600 px-4 py-2 text-white hover:bg-violet-500"
                >
                    Try Again
                </button>

            </div>
        );
    }

    const overview = statistics.overview;

    return (
        <div className="space-y-8">

            <header>

                <h1 className="text-3xl font-bold text-white">
                    Dashboard
                </h1>

                <p className="mt-2 text-zinc-400">
                    Welcome to your personal entertainment library.
                </p>

            </header>

            <section className="rounded-2xl border border-violet-500/20 bg-gradient-to-r from-violet-950 to-zinc-900 p-8">

                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

                    <div>

                        <h2 className="text-2xl font-bold text-white">
                            Your entertainment, all in one place.
                        </h2>

                        <p className="mt-2 text-zinc-400">
                            Discover, organise and track your favourite media.
                        </p>

                    </div>

                    <Link
                        to="/discover"
                        className="flex w-fit shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 font-medium text-white transition hover:bg-violet-500"
                    >
                        <Compass size={19} />
                        Discover Media
                        <ArrowRight size={16} />
                    </Link>

                </div>

            </section>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <StatCard
                    label="Total Media"
                    value={overview.total_media}
                    icon={Library}
                    description="Items in your library"
                />

                <StatCard
                    label="Completed"
                    value={overview.completed}
                    icon={CheckCircle2}
                    color="text-emerald-400"
                    description="Finished entertainment"
                />

                <StatCard
                    label="Favourites"
                    value={overview.favourites}
                    icon={Heart}
                    color="text-pink-400"
                    description="Your favourite titles"
                />

                <StatCard
                    label="Average Rating"
                    value={
                        overview.average_rating === null
                            ? "—"
                            : `${overview.average_rating}/10`
                    }
                    icon={Star}
                    color="text-yellow-400"
                    description={`${overview.rated_media} rated items`}
                />

            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                <MonthlyActivityChart statistics={statistics} />

                <StatusBreakdown statistics={statistics} />

            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                <StatisticsMediaList
                    title="Recently Added"
                    items={statistics.recently_added}
                    emptyMessage="Add something to your library to get started."
                />

                <StatisticsMediaList
                    title="Highest Rated"
                    items={statistics.highest_rated}
                    emptyMessage="Rate your media to see your top titles."
                />

            </div>

            <div className="flex justify-end">

                <Link
                    to="/statistics"
                    className="flex items-center gap-2 text-sm font-medium text-violet-400 hover:text-violet-300"
                >
                    View Detailed Statistics
                    <ArrowRight size={16} />
                </Link>

            </div>

        </div>
    );
}