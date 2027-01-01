import {
    Library,
    CheckCircle2,
    Star,
    Heart,
    FolderOpen,
    Target,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import { useStatistics } from "../hooks/useStatistics";

import StatCard from "../components/statistics/StatCard";

import StatisticsMediaList from "../components/statistics/StatisticsMediaList";

import {
    MonthlyActivityChart,
    MediaDistributionChart,
    RatingDistributionChart,
    StatusBreakdown
} from "../components/statistics/StatisticsCharts";

export default function Statistics() {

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
                    {error || "Unable to load statistics"}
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

    const completionRate =
        overview.total_media > 0
            ? Math.round(
                overview.completed /
                overview.total_media * 100
            )
            : 0;

    return (
        <div className="space-y-8">

            <header>

                <h1 className="text-3xl font-bold text-white">
                    Statistics
                </h1>

                <p className="mt-2 text-zinc-400">
                    Explore your entertainment habits and library insights.
                </p>

            </header>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                <StatCard
                    label="Total Media"
                    value={overview.total_media}
                    icon={Library}
                />

                <StatCard
                    label="Completed"
                    value={overview.completed}
                    icon={CheckCircle2}
                    color="text-emerald-400"
                />

                <StatCard
                    label="Completion Rate"
                    value={`${completionRate}%`}
                    icon={Target}
                    color="text-blue-400"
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

                <StatCard
                    label="Favourites"
                    value={overview.favourites}
                    icon={Heart}
                    color="text-pink-400"
                />

                <StatCard
                    label="Collections"
                    value={overview.collections}
                    icon={FolderOpen}
                    color="text-orange-400"
                />

            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                <MediaDistributionChart statistics={statistics} />

                <StatusBreakdown statistics={statistics} />

                <MonthlyActivityChart statistics={statistics} />

                <RatingDistributionChart statistics={statistics} />

            </div>

            <StatisticsMediaList
                title="Your Highest Rated Media"
                items={statistics.highest_rated}
                emptyMessage="You haven't rated any media yet."
            />

        </div>
    );
}