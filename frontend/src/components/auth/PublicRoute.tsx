import {
    Navigate,
    Outlet
} from "react-router-dom";

import { LoaderCircle } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";

function PublicRoute() {

    const {
        isAuthenticated,
        loading
    } = useAuth();

    if (loading) {

        return (
            <div className="flex min-h-screen items-center justify-center bg-zinc-950">

                <LoaderCircle
                    className="h-10 w-10 animate-spin text-violet-500"
                />

            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default PublicRoute;