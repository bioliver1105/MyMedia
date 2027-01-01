import { useEffect, useState } from "react";

import {
    Plus,
    Heart,
    Trash2,
    LoaderCircle,
    Save,
    CheckCircle2
} from "lucide-react";

import AddToCollectionButton from "./AddToCollectionButton";

import { ApiError } from "../../services/api";

import {
    getLibraryItem,
    addToLibrary,
    updateLibraryItem,
    removeFromLibrary
} from "../../services/library.service";

import {
    LIBRARY_STATUSES
} from "../../types/library.types";

import type {
    LibraryItem,
    LibraryStatus,
    UpdateLibraryInput
} from "../../types/library.types";

interface LibraryControlsProps {
    mediaId: number;
    onChange?: (item: LibraryItem | null) => void;
}

function LibraryControls({
    mediaId,
    onChange
}: LibraryControlsProps) {

    const [item, setItem] =
        useState<LibraryItem | null>(null);

    const [loading, setLoading] = useState(true);

    const [busy, setBusy] = useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [notes, setNotes] = useState("");

    const [message, setMessage] = useState("");

    const [retry, setRetry] = useState(0);

    useEffect(() => {

        const controller = new AbortController();

        async function load() {

            setLoading(true);
            setError(null);
            setItem(null);
            setNotes("");
            setMessage("");

            try {

                const result = await getLibraryItem(
                    mediaId,
                    controller.signal
                );

                if (!controller.signal.aborted) {

                    setItem(result);
                    setNotes(result.notes ?? "");

                }

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                if (
                    error instanceof ApiError &&
                    error.statusCode === 404
                ) {

                    setItem(null);

                } else {

                    setError(
                        error instanceof Error
                            ? error.message
                            : "Unable to load library entry"
                    );

                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }
        }

        void load();

        return () => controller.abort();

    }, [mediaId, retry]);

    async function handleAdd() {

        setBusy(true);
        setError(null);
        setMessage("");

        try {

            const result = await addToLibrary(mediaId);

            setItem(result);
            setNotes(result.notes ?? "");
            setMessage("Added to your library");

            onChange?.(result);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to add media"
            );

        } finally {

            setBusy(false);

        }
    }

    async function handleUpdate(
        input: UpdateLibraryInput
    ) {

        setBusy(true);
        setError(null);
        setMessage("");

        try {

            const result = await updateLibraryItem(
                mediaId,
                input
            );

            setItem(result);

            if (input.notes !== undefined) {
                setNotes(result.notes ?? "");
            }

            setMessage("Changes saved");

            onChange?.(result);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to update media"
            );

        } finally {

            setBusy(false);

        }
    }

    async function handleRemove() {

        if (
            !window.confirm(
                "Remove this item from your library?"
            )
        ) {
            return;
        }

        setBusy(true);
        setError(null);
        setMessage("");

        try {

            await removeFromLibrary(mediaId);

            setItem(null);
            setNotes("");
            setMessage("Removed from your library");

            onChange?.(null);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to remove media"
            );

        } finally {

            setBusy(false);

        }
    }

    const fieldClass =
        "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-violet-500 disabled:opacity-50";

    if (loading) {

        return (

            <div className="flex items-center gap-3 text-zinc-400">

                <LoaderCircle
                    size={20}
                    className="animate-spin text-violet-500"
                />

                Loading library information...

            </div>

        );
    }

    return (

        <section className="space-y-5 rounded-xl border border-zinc-800 bg-zinc-900 p-5">

            <h2 className="text-lg font-semibold text-white">
                My Library
            </h2>

            {error && (

                <div
                    role="alert"
                    className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400"
                >

                    {error}

                    {!item && (

                        <button
                            onClick={() =>
                                setRetry(value => value + 1)
                            }
                            className="ml-3 underline"
                        >
                            Retry
                        </button>

                    )}

                </div>

            )}

            {message && (

                <div
                    role="status"
                    className="flex items-center gap-2 text-sm text-green-400"
                >

                    <CheckCircle2 size={16} />

                    {message}

                </div>

            )}

            {!item ? (

                <button
                    onClick={handleAdd}
                    disabled={busy || Boolean(error)}
                    className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 font-medium text-white hover:bg-violet-500 disabled:opacity-50"
                >

                    {busy ? (

                        <LoaderCircle
                            size={18}
                            className="animate-spin"
                        />

                    ) : (

                        <Plus size={18} />

                    )}

                    Add to My Library

                </button>

            ) : (

                <>

                    <div className="flex items-center gap-2 text-sm text-green-400">

                        <CheckCircle2 size={18} />

                        In your library

                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">

                        <label className="space-y-2">

                            <span className="block text-sm text-zinc-400">
                                Status
                            </span>

                            <select
                                value={item.status}
                                disabled={busy}
                                className={fieldClass}
                                onChange={event =>
                                    void handleUpdate({
                                        status: event.target.value as LibraryStatus
                                    })
                                }
                            >

                                {LIBRARY_STATUSES.map(status => (

                                    <option
                                        key={status.value}
                                        value={status.value}
                                    >
                                        {status.label}
                                    </option>

                                ))}

                            </select>

                        </label>

                        <label className="space-y-2">

                            <span className="block text-sm text-zinc-400">
                                Your rating
                            </span>

                            <select
                                value={item.rating ?? ""}
                                disabled={busy}
                                className={fieldClass}
                                onChange={event =>
                                    void handleUpdate({
                                        rating: event.target.value
                                            ? Number(event.target.value)
                                            : null
                                    })
                                }
                            >

                                <option value="">
                                    Not rated
                                </option>

                                {Array.from(
                                    { length: 10 },
                                    (_, i) => i + 1
                                ).map(rating => (

                                    <option
                                        key={rating}
                                        value={rating}
                                    >
                                        {rating} / 10
                                    </option>

                                ))}

                            </select>

                        </label>

                    </div>

                    <button
                        disabled={busy}
                        aria-pressed={item.is_favourite}
                        onClick={() =>
                            void handleUpdate({
                                is_favourite: !item.is_favourite
                            })
                        }
                        className={`inline-flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium disabled:opacity-50 ${
                            item.is_favourite
                                ? "border-pink-500/30 bg-pink-500/10 text-pink-400"
                                : "border-zinc-700 bg-zinc-800 text-zinc-300"
                        }`}
                    >

                        <Heart
                            size={18}
                            fill={
                                item.is_favourite
                                    ? "currentColor"
                                    : "none"
                            }
                        />

                        {item.is_favourite
                            ? "Added to Favourites"
                            : "Add to Favourites"}

                    </button>

                    <div className="space-y-3">

                        <label className="block space-y-2">

                            <span className="block text-sm text-zinc-400">
                                Personal notes
                            </span>

                            <textarea
                                value={notes}
                                onChange={event =>
                                    setNotes(event.target.value)
                                }
                                disabled={busy}
                                maxLength={5000}
                                rows={4}
                                placeholder="Write your thoughts..."
                                className={`${fieldClass} resize-y`}
                            />

                        </label>

                        <div className="flex items-center justify-between">

                            <span className="text-xs text-zinc-500">
                                {notes.length} / 5000
                            </span>

                            <button
                                disabled={
                                    busy ||
                                    notes === (item.notes ?? "")
                                }
                                onClick={() =>
                                    void handleUpdate({ notes })
                                }
                                className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-500 disabled:opacity-40"
                            >

                                <Save size={16} />

                                Save notes

                            </button>

                        </div>

                    </div>

                    <div className="space-y-2 border-t border-zinc-800 pt-4 text-sm text-zinc-400">

                        <p>
                            Added: {new Date(item.added_at).toLocaleDateString()}
                        </p>

                        {item.started_at && (

                            <p>
                                Started: {new Date(item.started_at).toLocaleDateString()}
                            </p>

                        )}

                        {item.finished_at && (

                            <p>
                                Completed: {new Date(item.finished_at).toLocaleDateString()}
                            </p>

                        )}

                    </div>

                    <button
                        disabled={busy}
                        onClick={handleRemove}
                        className="inline-flex items-center gap-2 text-sm text-red-400 hover:text-red-300 disabled:opacity-50"
                    >

                        <Trash2 size={16} />

                        Remove from My Library

                    </button>

                </>

            )}

            <div className="border-t border-zinc-800 pt-5">

                <AddToCollectionButton
                    key={mediaId}
                    mediaId={mediaId}
                />

            </div>

        </section>

    );
}

export default LibraryControls;