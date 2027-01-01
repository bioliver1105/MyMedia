import { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
    FolderOpen,
    FolderPlus,
    Plus,
    Pencil,
    Trash2,
    ArrowLeft,
    Film,
    LoaderCircle,
    X,
    Lock
} from "lucide-react";

import {
    getCollections,
    getCollectionDetails,
    createCollection,
    updateCollection,
    deleteCollection,
    removeCollectionItem
} from "../services/collection.service";

import type {
    Collection,
    CollectionDetails
} from "../types/collection.types";

function Collections() {

    const [collections, setCollections] =
        useState<Collection[]>([]);

    const [selected, setSelected] =
        useState<CollectionDetails | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [busy, setBusy] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [showForm, setShowForm] =
        useState(false);

    const [editingId, setEditingId] =
        useState<number | null>(null);

    const [name, setName] =
        useState("");

    const [description, setDescription] =
        useState("");

    const [search, setSearch] =
        useState("");

    const [refresh, setRefresh] =
        useState(0);

    useEffect(() => {

        const controller = new AbortController();

        async function load() {

            setLoading(true);
            setError(null);

            try {

                const result = await getCollections(
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setCollections(result);
                }

            } catch (error) {

                if (!controller.signal.aborted) {

                    setError(
                        error instanceof Error
                            ? error.message
                            : "Unable to load collections"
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

    }, [refresh]);

    function openCreateForm() {

        setEditingId(null);
        setName("");
        setDescription("");
        setError(null);
        setShowForm(true);

    }

    function openEditForm(
        collection: Collection
    ) {

        setEditingId(collection.id);
        setName(collection.name);

        setDescription(
            collection.description ?? ""
        );

        setError(null);
        setShowForm(true);

    }

    function closeForm() {

        setShowForm(false);
        setEditingId(null);
        setName("");
        setDescription("");

    }

    async function handleSave() {

        if (!name.trim()) {
            return;
        }

        setBusy(true);
        setError(null);

        try {

            const input = {
                name: name.trim(),
                description:
                    description.trim() || null
            };

            if (editingId !== null) {

                const result =
                    await updateCollection(
                        editingId,
                        input
                    );

                setCollections(current =>
                    current.map(collection =>
                        collection.id === result.id
                            ? result
                            : collection
                    )
                );

                setSelected(current =>
                    current?.id === result.id
                        ? {
                            ...current,
                            ...result
                        }
                        : current
                );

            } else {

                const result =
                    await createCollection(input);

                setCollections(current => [
                    result,
                    ...current
                ]);

            }

            closeForm();

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to save collection"
            );

        } finally {

            setBusy(false);

        }
    }

    async function openCollection(
        id: number
    ) {

        setBusy(true);
        setError(null);

        try {

            const result =
                await getCollectionDetails(id);

            setSelected(result);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to open collection"
            );

        } finally {

            setBusy(false);

        }
    }

    async function handleDelete(
        collection: Collection
    ) {

        if (
            !window.confirm(
                `Delete "${collection.name}"? Media in your library will not be deleted.`
            )
        ) {
            return;
        }

        setBusy(true);
        setError(null);

        try {

            await deleteCollection(
                collection.id
            );

            setCollections(current =>
                current.filter(
                    item => item.id !== collection.id
                )
            );

            setSelected(current =>
                current?.id === collection.id
                    ? null
                    : current
            );

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to delete collection"
            );

        } finally {

            setBusy(false);

        }
    }

    async function handleRemoveItem(
        mediaId: number
    ) {

        if (!selected) {
            return;
        }

        if (
            !window.confirm(
                "Remove this media from the collection?"
            )
        ) {
            return;
        }

        const collectionId = selected.id;

        setBusy(true);
        setError(null);

        try {

            await removeCollectionItem(
                collectionId,
                mediaId
            );

            setSelected(current => {

                if (
                    !current ||
                    current.id !== collectionId
                ) {
                    return current;
                }

                return {
                    ...current,
                    item_count: Math.max(
                        0,
                        current.item_count - 1
                    ),
                    items: current.items.filter(
                        item => item.media_id !== mediaId
                    )
                };

            });

            setCollections(current =>
                current.map(collection =>
                    collection.id === collectionId
                        ? {
                            ...collection,
                            item_count: Math.max(
                                0,
                                collection.item_count - 1
                            )
                        }
                        : collection
                )
            );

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

    const filteredCollections =
        collections.filter(collection =>
            collection.name
                .toLowerCase()
                .includes(
                    search.trim().toLowerCase()
                )
        );

    const fieldClass =
        "w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-violet-500";

    return (

        <div className="space-y-6">

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <h1 className="text-3xl font-bold text-white">
                        Collections
                    </h1>

                    <p className="mt-2 text-zinc-400">
                        Organise your entertainment into personal collections.
                    </p>

                </div>

                {!selected && (

                    <button
                        disabled={busy || showForm || loading}
                        onClick={openCreateForm}
                        className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-3 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
                    >

                        <Plus size={18} />

                        New Collection

                    </button>

                )}

            </div>

            {error && (

                <div
                    role="alert"
                    className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400"
                >

                    {error}

                    <button
                        onClick={() => setError(null)}
                        className="ml-3 underline"
                    >
                        Dismiss
                    </button>

                    {!selected && !showForm && (

                        <button
                            onClick={() =>
                                setRefresh(value => value + 1)
                            }
                            className="ml-3 underline"
                        >
                            Reload
                        </button>

                    )}

                </div>

            )}

            {showForm && (

                <form
                    onSubmit={event => {
                        event.preventDefault();
                        void handleSave();
                    }}
                    className="space-y-5 rounded-xl border border-zinc-700 bg-zinc-900 p-6"
                >

                    <div className="flex items-center justify-between">

                        <h2 className="text-xl font-semibold text-white">

                            {editingId === null
                                ? "Create Collection"
                                : "Edit Collection"}

                        </h2>

                        <button
                            type="button"
                            aria-label="Close form"
                            disabled={busy}
                            onClick={closeForm}
                            className="text-zinc-400 hover:text-white"
                        >

                            <X size={22} />

                        </button>

                    </div>

                    <label className="block space-y-2">

                        <span className="text-sm text-zinc-300">
                            Collection name
                        </span>

                        <input
                            required
                            value={name}
                            maxLength={100}
                            disabled={busy}
                            onChange={event =>
                                setName(event.target.value)
                            }
                            placeholder="e.g. Best Sci-Fi Movies"
                            className={fieldClass}
                        />

                    </label>

                    <label className="block space-y-2">

                        <span className="text-sm text-zinc-300">
                            Description (optional)
                        </span>

                        <textarea
                            value={description}
                            maxLength={2000}
                            disabled={busy}
                            rows={4}
                            onChange={event =>
                                setDescription(event.target.value)
                            }
                            placeholder="What is this collection about?"
                            className={`${fieldClass} resize-y`}
                        />

                    </label>

                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            disabled={busy}
                            onClick={closeForm}
                            className="rounded-lg border border-zinc-700 px-5 py-2 text-sm text-zinc-300"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={busy || !name.trim()}
                            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2 text-sm text-white hover:bg-violet-500 disabled:opacity-50"
                        >

                            {busy && (

                                <LoaderCircle
                                    size={16}
                                    className="animate-spin"
                                />

                            )}

                            {editingId === null
                                ? "Create Collection"
                                : "Save Changes"}

                        </button>

                    </div>

                </form>

            )}

            {loading ? (

                <div className="flex justify-center py-24">

                    <LoaderCircle
                        size={40}
                        className="animate-spin text-violet-500"
                    />

                </div>

            ) : selected ? (

                <div className="space-y-6">

                    <button
                        disabled={busy || showForm}
                        onClick={() => {
                            setSelected(null);
                            setError(null);
                        }}
                        className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
                    >

                        <ArrowLeft size={18} />

                        All Collections

                    </button>

                    <div className="rounded-2xl border border-zinc-800 bg-linear-to-br from-violet-950 to-zinc-900 p-8">

                        <FolderOpen
                            size={48}
                            className="text-violet-400"
                        />

                        <h2 className="mt-5 text-3xl font-bold text-white">
                            {selected.name}
                        </h2>

                        <p className="mt-3 text-zinc-300">

                            {selected.description ||
                                "No description provided."}

                        </p>

                        <div className="mt-4 flex items-center gap-4 text-sm text-zinc-400">

                            <span>
                                {selected.item_count} items
                            </span>

                            <span className="flex items-center gap-1">

                                <Lock size={14} />

                                Private

                            </span>

                        </div>

                        <div className="mt-6 flex gap-3">

                            <button
                                disabled={busy || showForm}
                                onClick={() =>
                                    openEditForm(selected)
                                }
                                className="inline-flex items-center gap-2 rounded-lg bg-zinc-800 px-4 py-2 text-sm text-white"
                            >

                                <Pencil size={16} />

                                Edit

                            </button>

                            <button
                                disabled={busy || showForm}
                                onClick={() =>
                                    void handleDelete(selected)
                                }
                                className="inline-flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-2 text-sm text-red-400"
                            >

                                <Trash2 size={16} />

                                Delete

                            </button>

                        </div>

                    </div>

                    {selected.items.length === 0 ? (

                        <div className="rounded-xl border border-zinc-800 py-20 text-center">

                            <FolderOpen
                                size={48}
                                className="mx-auto text-zinc-600"
                            />

                            <h3 className="mt-4 font-semibold text-white">
                                This collection is empty
                            </h3>

                            <p className="mt-2 text-sm text-zinc-400">
                                Discover media and add it to this collection.
                            </p>

                            <Link
                                to="/discover"
                                className="mt-5 inline-block rounded-lg bg-violet-600 px-5 py-3 text-sm text-white"
                            >
                                Explore Media
                            </Link>

                        </div>

                    ) : (

                        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">

                            {selected.items.map(item => (

                                <article
                                    key={item.media_id}
                                    className="relative overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900"
                                >

                                    <Link
                                        to={`/media/${item.media_id}`}
                                    >

                                        <div className="aspect-[2/3] overflow-hidden bg-zinc-800">

                                            {item.poster_url ? (

                                                <img
                                                    src={item.poster_url}
                                                    alt={item.title}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover"
                                                />

                                            ) : (

                                                <div className="flex h-full items-center justify-center">

                                                    <Film
                                                        size={40}
                                                        className="text-violet-400"
                                                    />

                                                </div>

                                            )}

                                        </div>

                                        <div className="p-4">

                                            <h3 className="truncate font-semibold text-white">
                                                {item.title}
                                            </h3>

                                            <p className="mt-1 text-xs capitalize text-zinc-400">
                                                {item.media_type}
                                            </p>

                                        </div>

                                    </Link>

                                    <button
                                        disabled={busy}
                                        aria-label={`Remove ${item.title}`}
                                        title="Remove from collection"
                                        onClick={() =>
                                            void handleRemoveItem(
                                                item.media_id
                                            )
                                        }
                                        className="absolute right-2 top-2 rounded-full bg-black/70 p-2 text-red-400 hover:bg-black disabled:opacity-50"
                                    >

                                        <Trash2 size={18} />

                                    </button>

                                </article>

                            ))}

                        </div>

                    )}

                </div>

            ) : (

                <>

                    <input
                        type="search"
                        aria-label="Search collections"
                        value={search}
                        onChange={event =>
                            setSearch(event.target.value)
                        }
                        placeholder="Search collections..."
                        className={fieldClass}
                    />

                    {filteredCollections.length === 0 ? (

                        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 py-24 text-center">

                            <FolderPlus
                                size={56}
                                className="mx-auto text-zinc-600"
                            />

                            <h2 className="mt-5 text-xl font-semibold text-white">
                                No collections found
                            </h2>

                            <p className="mt-2 text-sm text-zinc-400">
                                Create a collection or change your search.
                            </p>

                            <button
                                disabled={busy || showForm}
                                onClick={openCreateForm}
                                className="mt-6 rounded-lg bg-violet-600 px-5 py-3 text-sm text-white"
                            >
                                Create Collection
                            </button>

                        </div>

                    ) : (

                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">

                            {filteredCollections.map(collection => (

                                <article
                                    key={collection.id}
                                    className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition hover:border-violet-500/50"
                                >

                                    <button
                                        disabled={busy || showForm}
                                        onClick={() =>
                                            void openCollection(
                                                collection.id
                                            )
                                        }
                                        className="block w-full text-left disabled:opacity-50"
                                    >

                                        <div className="flex h-36 items-center justify-center bg-linear-to-br from-violet-950 to-zinc-800">

                                            <FolderOpen
                                                size={64}
                                                className="text-violet-400"
                                            />

                                        </div>

                                        <div className="space-y-3 p-5">

                                            <h2 className="truncate text-lg font-semibold text-white">
                                                {collection.name}
                                            </h2>

                                            <p className="line-clamp-2 min-h-10 text-sm text-zinc-400">

                                                {collection.description ||
                                                    "No description"}

                                            </p>

                                            <div className="flex items-center justify-between text-xs text-zinc-400">

                                                <span>
                                                    {collection.item_count} items
                                                </span>

                                                <span className="flex items-center gap-1">

                                                    <Lock size={13} />

                                                    Private

                                                </span>

                                            </div>

                                        </div>

                                    </button>

                                    <div className="flex justify-end gap-4 border-t border-zinc-800 px-5 py-3">

                                        <button
                                            disabled={busy || showForm}
                                            aria-label={`Edit ${collection.name}`}
                                            onClick={() =>
                                                openEditForm(collection)
                                            }
                                            className="text-zinc-400 hover:text-violet-400"
                                        >

                                            <Pencil size={18} />

                                        </button>

                                        <button
                                            disabled={busy || showForm}
                                            aria-label={`Delete ${collection.name}`}
                                            onClick={() =>
                                                void handleDelete(collection)
                                            }
                                            className="text-zinc-400 hover:text-red-400"
                                        >

                                            <Trash2 size={18} />

                                        </button>

                                    </div>

                                </article>

                            ))}

                        </div>

                    )}

                </>

            )}

        </div>

    );
}

export default Collections;