import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { LoaderCircle } from "lucide-react";

import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import PublicRoute from "./components/auth/PublicRoute";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Discover = lazy(() => import("./pages/Discover"));
const MediaDetails = lazy(() => import("./pages/MediaDetails"));
const TmdbDetails = lazy(() => import("./pages/TmdbDetails"));
const Library = lazy(() => import("./pages/Library"));
const Favourites = lazy(() => import("./pages/Favourites"));
const Collections = lazy(() => import("./pages/Collections"));
const Activity = lazy(() => import("./pages/Activity"));
const Statistics = lazy(() => import("./pages/Statistics"));
const Settings = lazy(() => import("./pages/Settings"));
const NotFound = lazy(() => import("./pages/NotFound"));

function PageLoader() {
    return (
        <div
            role="status"
            className="flex min-h-screen flex-col items-center justify-center gap-4 bg-zinc-950"
        >
            <LoaderCircle
                size={32}
                className="animate-spin text-violet-500"
            />
            <p className="text-sm text-zinc-400">
                Loading MyMedia...
            </p>
        </div>
    );
}

function App() {
    return (
        <Suspense fallback={<PageLoader />}>
            <Routes>
                <Route element={<PublicRoute />}>
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                </Route>

                <Route element={<ProtectedRoute />}>
                    <Route path="/" element={<MainLayout />}>
                        <Route index element={<Dashboard />} />
                        <Route path="discover" element={<Discover />} />
                        <Route path="media/:id" element={<MediaDetails />} />
                        <Route path="tmdb/:type/:id" element={<TmdbDetails />} />
                        <Route path="library" element={<Library />} />
                        <Route path="favourites" element={<Favourites />} />
                        <Route path="collections" element={<Collections />} />
                        <Route path="activity" element={<Activity />} />
                        <Route path="statistics" element={<Statistics />} />
                        <Route path="settings" element={<Settings />} />
                        <Route path="*" element={<NotFound />} />
                    </Route>
                </Route>
            </Routes>
        </Suspense>
    );
}

export default App;
