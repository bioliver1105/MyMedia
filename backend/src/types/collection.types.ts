import type { MediaItem } from "./media.types";

export interface Collection {
    id: number;
    user_id: number;
    name: string;
    description: string | null;
    is_public: boolean;
    created_at: string;
    item_count: number;
}

export interface CollectionItem extends MediaItem {
    collection_id: number;
    media_id: number;
    added_at: string;
}

export interface CollectionDetails extends Collection {
    items: CollectionItem[];
}

export interface CreateCollectionInput {
    name: string;
    description?: string | null;
}

export interface UpdateCollectionInput {
    name?: string;
    description?: string | null;
}