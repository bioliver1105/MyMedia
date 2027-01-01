import { useState } from "react";
import { Link } from "react-router-dom";

import {
    Download,
    LoaderCircle,
    CheckCircle,
    AlertCircle,
    ArrowRight
} from "lucide-react";

import {
    importTmdbMedia
} from "../../services/import.service";

import type {
    TmdbMediaType
} from "../../types/tmdb.types";

import type {
    MediaItem
} from "../../types/media.types";

interface ImportMediaButtonProps {
    type: TmdbMediaType;
    id: number;
}

function ImportMediaButton({
    type,
    id
}: ImportMediaButtonProps) {

    const [loading, setLoading] = useState(false);

    const [importedMedia, setImportedMedia] =
        useState<MediaItem | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const handleImport = async () => {

        if (loading || importedMedia) {
            return;
        }

        try {

            setLoading(true);
            setError(null);

            const result = await importTmdbMedia(
                type,
                id
            );

            setImportedMedia(result);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to import media"
            );

        } finally {

            setLoading(false);

        }
    };

    return (

        <div className="space-y-3">

            <button
                type="button"
                onClick={handleImport}
                disabled={loading || importedMedia !== null}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                    importedMedia
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-violet-600 text-white hover:bg-violet-500"
                } disabled:cursor-not-allowed`}
            >

                {loading ? (

                    <>
                        <LoaderCircle
                            size={18}
                            className="animate-spin"
                        />

                        Importing...
                    </>

                ) : importedMedia ? (

                    <>
                        <CheckCircle size={18} />

                        Imported successfully
                    </>

                ) : (

                    <>
                        <Download size={18} />

                        Import to Catalogue
                    </>

                )}

            </button>

            {error && (

                <div
                    role="alert"
                    className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
                >

                    <AlertCircle
                        size={18}
                        className="shrink-0"
                    />

                    {error}

                </div>

            )}

            {importedMedia && (

                <div className="space-y-2">

                    <p
                        role="status"
                        className="text-sm text-zinc-400"
                    >

                        {importedMedia.title} is now
                        available in your local catalogue.

                    </p>

                    <Link
                        to={`/media/${importedMedia.id}`}
                        className="inline-flex items-center gap-2 text-sm font-medium text-violet-400 hover:text-violet-300"
                    >

                        View in Local Catalogue

                        <ArrowRight size={16} />

                    </Link>

                </div>

            )}

        </div>

    );
}

export default ImportMediaButton;