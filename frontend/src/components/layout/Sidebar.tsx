import { NavLink } from "react-router-dom";

import {
    Film,
    LayoutDashboard,
    Compass,
    Library,
    Heart,
    Layers,
    History,
    BarChart3,
    Settings
} from "lucide-react";

const navigationItems = [
    {
        label: "Dashboard",
        icon: LayoutDashboard,
        path: "/"
    },
    {
        label: "Discover",
        icon: Compass,
        path: "/discover"
    },
    {
        label: "My Library",
        icon: Library,
        path: "/library"
    },
    {
        label: "Favourites",
        icon: Heart,
        path: "/favourites"
    },
    {
        label: "Collections",
        icon: Layers,
        path: "/collections"
    },
    {
        label: "Activity",
        icon: History,
        path: "/activity"
    },
    {
        label: "Statistics",
        icon: BarChart3,
        path: "/statistics"
    }
];

function Sidebar() {
    return (
        <aside className="fixed inset-y-0 left-0 flex w-64 flex-col border-r border-zinc-800 bg-zinc-950">

            <NavLink
                to="/"
                className="flex items-center gap-3 px-6 py-7"
            >
                <div className="rounded-xl bg-violet-600/15 p-2.5">
                    <Film
                        size={25}
                        className="text-violet-400"
                    />
                </div>

                <h1 className="text-2xl font-bold tracking-tight">
                    My<span className="text-violet-500">Media</span>
                </h1>
            </NavLink>

            <div className="flex-1 overflow-y-auto px-4">

                <p className="mb-3 px-3 text-xs font-semibold tracking-wider text-zinc-500">
                    MENU
                </p>

                <nav className="space-y-1">

                    {navigationItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/"}
                                className={({ isActive }) => `
                                    flex w-full items-center gap-3
                                    rounded-xl px-3 py-3
                                    text-sm font-medium
                                    transition-colors
                                    ${
                                        isActive
                                            ? "bg-violet-600/15 text-violet-400"
                                            : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                                    }
                                `}
                            >
                                <Icon size={20} />
                                {item.label}
                            </NavLink>
                        );
                    })}

                </nav>

            </div>

            <div className="border-t border-zinc-800 p-4">

                <NavLink
                    to="/settings"
                    className={({ isActive }) => `
                        flex w-full items-center gap-3
                        rounded-xl px-3 py-3 text-sm
                        transition-colors
                        ${
                            isActive
                                ? "bg-violet-600/15 text-violet-400"
                                : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        }
                    `}
                >
                    <Settings size={20} />
                    Settings
                </NavLink>

            </div>

        </aside>
    );
}

export default Sidebar;
