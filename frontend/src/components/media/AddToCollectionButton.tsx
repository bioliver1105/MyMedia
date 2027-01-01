import { useState } from "react";

import {
    FolderPlus,
    LoaderCircle,
    CheckCircle2,
    X
} from "lucide-react";

import {
    getCollections,
    addCollectionItem,
    createCollection
} from "../../services/collection.service";

import type {
    Collection
} from "../../types/collection.types";

interface AddToCollectionButtonProps {
    mediaId: number;
}

function AddToCollectionButton({
    mediaId
}: AddToCollectionButtonProps) {

    const [open, setOpen] = useState(false);

    const [collections, setCollections] =
        useState<Collection[]>([]);

    const [loading, setLoading] = useState(false);

    const [busy, setBusy] = useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [message, setMessage] = useState("");

    const [name, setName] = useState("");

    const [addedIds, setAddedIds] =
        useState<number[]>([]);

    async function handleOpen() {

        setOpen(true);
        setLoading(true);
        setError(null);
        setMessage("");
        setAddedIds([]);

        try {

            const result = await getCollections();

            setCollections(result);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to load collections"
            );

        } finally {

            setLoading(false);

        }
    }

    async function handleAdd(
        collection: Collection
    ) {

        setBusy(true);
        setError(null);
        setMessage("");

        try {

            const result = await addCollectionItem(
                collection.id,
                mediaId
            );

            setCollections(current =>
                current.map(item =>
                    item.id === collection.id
                        ? {
                            ...item,
                            item_count: result.item_count
                        }
                        : item
                )
            );

            setAddedIds(current => [
                ...current,
                collection.id
            ]);

            setMessage(
                `Added to ${collection.name}`
            );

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

    async function handleCreate() {

        if (!name.trim()) {
            return;
        }

        setBusy(true);
        setError(null);
        setMessage("");

        try {

            const collection =
                await createCollection({
                    name: name.trim()
                });

            setCollections(current => [
                collection,
                ...current
            ]);

            setName("");

            const result = await addCollectionItem(
                collection.id,
                mediaId
            );

            setCollections(current =>
                current.map(item =>
                    item.id === collection.id
                        ? {
                            ...item,
                            item_count: result.item_count
                        }
                        : item
                )
            );

            setAddedIds(current => [
                ...current,
                collection.id
            ]);

            setMessage(
                `Created and added to ${collection.name}`
            );

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to create or update collection"
            );

        } finally {

            setBusy(false);

        }
    }

    return (

        <div className="space-y-3">

            <button
                type="button"
                disabled={open}
                onClick={() => void handleOpen()}
                className="inline-flex items-center gap-2 rounded-lg border border-violet-500/40 bg-violet-500/10 px-5 py-3 text-sm font-medium text-violet-300 hover:bg-violet-500/20 disabled:opacity-50"
            >

                <FolderPlus size={18} />

                Add to Collection

            </button>

            {open && (

                <div className="space-y-4 rounded-xl border border-zinc-700 bg-zinc-900 p-5">

                    <div className="flex items-center justify-between">

                        <h3 className="font-semibold text-white">
                            Choose a collection
                        </h3>

                        <button
                            type="button"
                            aria-label="Close collections"
                            disabled={busy || loading}
                            onClick={() => setOpen(false)}
                            className="text-zinc-400 hover:text-white"
                        >
                            <X size={20} />
                        </button>

                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-red-400"
                        >
                            {error}
                        </p>
                    )}

                    {message && (

                        <p
                            role="status"
                            className="flex items-center gap-2 text-sm text-green-400"
                        >

                            <CheckCircle2 size={16} />

                            {message}

                        </p>

                    )}

                    {loading ? (

                        <LoaderCircle
                            className="animate-spin text-violet-500"
                        />

                    ) : (

                        <div className="max-h-64 space-y-2 overflow-y-auto">

                            {collections.length === 0 && (

                                <p className="text-sm text-zinc-400">
                                    No collections yet. Create one below.
                                </p>

                            )}

                            {collections.map(collection => (

                                <button
                                    key={collection.id}
                                    type="button"
                                    disabled={
                                        busy ||
                                        addedIds.includes(collection.id)
                                    }
                                    onClick={() =>
                                        void handleAdd(collection)
                                    }
                                    className="flex w-full items-center justify-between rounded-lg border border-zinc-700 bg-zinc-800 p-3 text-left hover:border-violet-500 disabled:opacity-50"
                                >

                                    <div>

                                        <p className="font-medium text-white">
                                            {collection.name}
                                        </p>

                                        <p className="text-xs text-zinc-400">
                                            {collection.item_count} items
                                        </p>

                                    </div>

                                    {addedIds.includes(collection.id)
                                        ? (
                                            <CheckCircle2
                                                size={18}
                                                className="text-green-400"
                                            />
                                        )
                                        : (
                                            <FolderPlus
                                                size={18}
                                                className="text-violet-400"
                                            />
                                        )}

                                </button>

                            ))}

                        </div>

                    )}

                    <form
                        onSubmit={event => {
                            event.preventDefault();
                            void handleCreate();
                        }}
                        className="space-y-3 border-t border-zinc-700 pt-4"
                    >

                        <p className="text-sm font-medium text-zinc-300">
                            Create a new collection
                        </p>

                        <input
                            value={name}
                            onChange={event =>
                                setName(event.target.value)
                            }
                            maxLength={100}
                            disabled={busy}
                            placeholder="Collection name"
                            aria-label="New collection name"
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                        />

                        <button
                            type="submit"
                            disabled={
                                busy ||
                                loading ||
                                !name.trim()
                            }
                            className="rounded-lg bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-500 disabled:opacity-50"
                        >
                            Create and Add
                        </button>

                    </form>

                </div>

            )}

        </div>

    );
}

export default AddToCollectionButton;