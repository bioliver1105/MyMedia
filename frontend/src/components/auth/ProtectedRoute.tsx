import {
    Navigate,
    Outlet
} from "react-router-dom";

import {
    LoaderCircle
} from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

function ProtectedRoute() {

    const {
        isAuthenticated,
        loading,
        sessionError,
        retrySession,
        logout
    } = useAuth();

    if (loading) {

        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950">

                <LoaderCircle
                    className="h-10 w-10 animate-spin text-violet-500"
                />

                <p className="mt-4 text-zinc-400">
                    Loading MyMedia...
                </p>

            </div>
        );
    }

    if (sessionError) {

        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-950 p-6 text-white">

                <p>{sessionError}</p>

                <button
                    onClick={retrySession}
                    className="rounded-xl bg-violet-600 px-5 py-3 hover:bg-violet-500"
                >
                    Try again
                </button>

                <button
                    onClick={logout}
                    className="text-sm text-zinc-400 hover:text-white"
                >
                    Return to login
                </button>

            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;