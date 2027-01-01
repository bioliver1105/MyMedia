import { Link } from "react-router-dom";

function NotFound() {
    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center">

            <h1 className="text-7xl font-bold text-violet-500">
                404
            </h1>

            <h2 className="mt-4 text-2xl font-semibold">
                Page not found
            </h2>

            <p className="mt-2 text-zinc-400">
                The page you are looking for does not exist.
            </p>

            <Link
            to="/"
            className="mt-6 rounded-xl bg-violet-600 px-3 text-white hover:bg-violet-500"
            >
                Back to Dashboard
            </Link>
        </div>
    );
}

export default NotFound;