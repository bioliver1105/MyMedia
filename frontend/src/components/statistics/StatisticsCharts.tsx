import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from "recharts";

import type {
    UserStatistics
} from "../../types/statistics.types";

const COLORS = [
    "#8b5cf6",
    "#3b82f6",
    "#10b981",
    "#f59e0b",
    "#ec4899"
];

const TOOLTIP_STYLE = {
    backgroundColor: "#18181b",
    border: "1px solid #3f3f46",
    borderRadius: "12px",
    color: "#ffffff"
};

const MEDIA_LABELS = {
    movie: "Movies",
    tv: "TV Shows",
    book: "Books",
    music: "Music",
    game: "Games"
};

interface ChartProps {
    statistics: UserStatistics;
}

export function MonthlyActivityChart({
    statistics
}: ChartProps) {

    const data = statistics.monthly_activity.map(item => ({
        ...item,
        label: new Date(`${item.month}-01T00:00:00Z`)
            .toLocaleDateString("en-NZ", {
                month: "short",
                year: "2-digit",
                timeZone: "UTC"
            })
    }));

    return (
        <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <h2 className="text-lg font-semibold text-white">
                Monthly Activity
            </h2>

            <p className="mb-6 mt-1 text-sm text-zinc-500">
                Media added and completed over the last six months
            </p>

            <div className="h-72 min-w-0">

                <ResponsiveContainer width="100%" height="100%">

                    <LineChart data={data}>

                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#27272a"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="label"
                            stroke="#71717a"
                            fontSize={12}
                        />

                        <YAxis
                            allowDecimals={false}
                            stroke="#71717a"
                            fontSize={12}
                        />

                        <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            labelStyle={{ color: "#ffffff" }}
                        />

                        <Legend />

                        <Line
                            type="monotone"
                            dataKey="added"
                            name="Added"
                            stroke="#8b5cf6"
                            strokeWidth={3}
                            dot={{ r: 4 }}
                        />

                        <Line
                            type="monotone"
                            dataKey="completed"
                            name="Completed"
                            stroke="#10b981"
                            strokeWidth={3}
                            dot={{ r: 4 }}
                        />

                    </LineChart>

                </ResponsiveContainer>

            </div>

        </section>
    );
}

export function MediaDistributionChart({
    statistics
}: ChartProps) {

    const data = statistics.media_distribution.map(item => ({
        name: MEDIA_LABELS[item.media_type],
        value: item.count
    }));

    return (
        <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <h2 className="text-lg font-semibold text-white">
                Media Distribution
            </h2>

            <p className="mb-4 mt-1 text-sm text-zinc-500">
                Your library by media type
            </p>

            {data.length === 0 ? (

                <div className="flex h-72 items-center justify-center text-sm text-zinc-500">
                    No media in your library yet.
                </div>

            ) : (

                <div className="h-72 min-w-0">

                    <ResponsiveContainer width="100%" height="100%">

                        <PieChart>

                            <Pie
                                data={data}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="45%"
                                innerRadius={65}
                                outerRadius={95}
                                paddingAngle={3}
                                stroke="none"
                            >

                                {data.map((item, index) => (
                                    <Cell
                                        key={item.name}
                                        fill={COLORS[index % COLORS.length]}
                                    />
                                ))}

                            </Pie>

                            <Tooltip contentStyle={TOOLTIP_STYLE} />

                            <Legend />

                        </PieChart>

                    </ResponsiveContainer>

                </div>

            )}

        </section>
    );
}

export function RatingDistributionChart({
    statistics
}: ChartProps) {

    return (
        <section className="min-w-0 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <h2 className="text-lg font-semibold text-white">
                Rating Distribution
            </h2>

            <p className="mb-6 mt-1 text-sm text-zinc-500">
                How you rate your entertainment
            </p>

            <div className="h-72 min-w-0">

                <ResponsiveContainer width="100%" height="100%">

                    <BarChart data={statistics.rating_distribution}>

                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#27272a"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="rating"
                            stroke="#71717a"
                            fontSize={12}
                        />

                        <YAxis
                            allowDecimals={false}
                            stroke="#71717a"
                            fontSize={12}
                        />

                        <Tooltip
                            contentStyle={TOOLTIP_STYLE}
                            cursor={{ fill: "#27272a" }}
                        />

                        <Bar
                            dataKey="count"
                            name="Media"
                            fill="#8b5cf6"
                            radius={[6, 6, 0, 0]}
                        />

                    </BarChart>

                </ResponsiveContainer>

            </div>

        </section>
    );
}

export function StatusBreakdown({
    statistics
}: ChartProps) {

    const overview = statistics.overview;

    const statuses = [
        {
            label: "Completed",
            count: overview.completed,
            color: "bg-emerald-500"
        },
        {
            label: "In Progress",
            count: overview.in_progress,
            color: "bg-blue-500"
        },
        {
            label: "Planned",
            count: overview.planned,
            color: "bg-violet-500"
        },
        {
            label: "On Hold",
            count: overview.on_hold,
            color: "bg-amber-500"
        },
        {
            label: "Dropped",
            count: overview.dropped,
            color: "bg-red-500"
        }
    ];

    return (
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <h2 className="text-lg font-semibold text-white">
                Library Status
            </h2>

            <p className="mb-6 mt-1 text-sm text-zinc-500">
                Track your entertainment progress
            </p>

            <div className="space-y-5">

                {statuses.map(status => {

                    const percentage =
                        overview.total_media > 0
                            ? Math.round(
                                status.count /
                                overview.total_media * 100
                            )
                            : 0;

                    return (

                        <div key={status.label}>

                            <div className="mb-2 flex justify-between text-sm">

                                <span className="text-zinc-300">
                                    {status.label}
                                </span>

                                <span className="text-zinc-400">
                                    {status.count} ({percentage}%)
                                </span>

                            </div>

                            <div className="h-2 overflow-hidden rounded-full bg-zinc-800">

                                <div
                                    className={`h-full rounded-full ${status.color}`}
                                    style={{ width: `${percentage}%` }}
                                />

                            </div>

                        </div>

                    );

                })}

            </div>

        </section>
    );
}