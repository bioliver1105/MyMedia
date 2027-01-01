import { useState } from "react";

import {
    Plus,
    LoaderCircle
} from "lucide-react";

import {
    addTmdbToLibrary
} from "../../services/library.service";

import LibraryControls from "./LibraryControls";

interface TmdbLibraryButtonProps {
    type: "movie" | "tv";
    id: number;
}

function TmdbLibraryButton({
    type,
    id
}: TmdbLibraryButtonProps) {

    const [mediaId, setMediaId] =
        useState<number | null>(null);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    async function handleAdd() {

        setLoading(true);
        setError(null);

        try {

            const result = await addTmdbToLibrary(
                type,
                id
            );

            setMediaId(result.media_id);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to add media"
            );

        } finally {
            setLoading(false);
        }
    }

    if (mediaId !== null) {

        return (
            <LibraryControls
                key={mediaId}
                mediaId={mediaId}
            />
        );
    }

    return (

        <div className="space-y-3">

            <button
                disabled={loading}
                onClick={handleAdd}
                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 font-medium text-white hover:bg-violet-500 disabled:opacity-50"
            >

                {loading ? (
                    <LoaderCircle
                        size={18}
                        className="animate-spin"
                    />
                ) : (
                    <Plus size={18} />
                )}

                {loading
                    ? "Adding to library..."
                    : "Add to My Library"}

            </button>

            {error && (
                <p
                    role="alert"
                    className="text-sm text-red-400"
                >
                    {error}
                </p>
            )}

        </div>
    );
}

export default TmdbLibraryButton;