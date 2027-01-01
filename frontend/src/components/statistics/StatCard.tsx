import type { LucideIcon } from "lucide-react";

interface StatCardProps {
    label: string;
    value: number | string;
    icon: LucideIcon;
    description?: string;
    color?: string;
}

export default function StatCard({
    label,
    value,
    icon: Icon,
    description,
    color = "text-violet-400"
}: StatCardProps) {

    return (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">

            <div className="flex items-center justify-between">

                <span className="text-sm text-zinc-400">
                    {label}
                </span>

                <div className={`rounded-xl bg-zinc-800 p-3 ${color}`}>
                    <Icon size={22} />
                </div>

            </div>

            <p className="mt-3 text-3xl font-bold text-white">
                {value}
            </p>

            {description && (
                <p className="mt-2 text-xs text-zinc-500">
                    {description}
                </p>
            )}

        </div>
    );
}