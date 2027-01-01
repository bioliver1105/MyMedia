import {
    Search,
    Bell,
    LogOut
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

function Header() {

    const { user, logout } = useAuth();

    const displayName =
        user?.display_name ||
        user?.username ||
        "User";

    const initial =
        displayName.charAt(0).toUpperCase();

    return (

        <header className="sticky top-0 z-10 flex h-20 items-center justify-between gap-6 border-b border-zinc-800 bg-zinc-950/90 px-8 backdrop-blur-xl">

            <div className="relative w-full max-w-md">

                <Search
                    size={20}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                />

                <input
                    type="search"
                    aria-label="Search media"
                    placeholder="Search movies, TV shows, books..."
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-3 pl-12 pr-4 text-sm text-white outline-none transition-colors placeholder:text-zinc-500 focus:border-violet-500"
                />

            </div>

            <div className="flex shrink-0 items-center gap-5">

                <button
                    aria-label="Notifications"
                    className="text-zinc-400 transition-colors hover:text-white"
                >
                    <Bell size={22} />
                </button>

                <div className="flex items-center gap-3">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-600 font-semibold text-white">

                        {initial}

                    </div>

                    <div className="hidden sm:block">

                        <p className="max-w-40 truncate text-sm font-medium text-white">

                            {displayName}

                        </p>

                        <p className="text-xs text-zinc-500">

                            @{user?.username}

                        </p>

                    </div>

                </div>

                <button
                    type="button"
                    onClick={logout}
                    title="Sign out"
                    aria-label="Sign out"
                    className="rounded-lg border border-zinc-800 p-2.5 text-zinc-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
                >

                    <LogOut size={18} />

                </button>

            </div>

        </header>
    );
}

export default Header;