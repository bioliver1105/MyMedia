import { apiRequest } from "./api";

import type {
    Collection,
    CollectionDetails,
    CreateCollectionInput,
    UpdateCollectionInput
} from "../types/collection.types";

export function getCollections(
    signal?: AbortSignal
): Promise<Collection[]> {

    return apiRequest<Collection[]>(
        "/collections",
        { signal }
    );
}

export function getCollectionDetails(
    id: number,
    signal?: AbortSignal
): Promise<CollectionDetails> {

    return apiRequest<CollectionDetails>(
        `/collections/${id}`,
        { signal }
    );
}

export function createCollection(
    input: CreateCollectionInput
): Promise<Collection> {

    return apiRequest<Collection>(
        "/collections",
        {
            method: "POST",
            body: JSON.stringify(input)
        }
    );
}

export function updateCollection(
    id: number,
    input: UpdateCollectionInput
): Promise<Collection> {

    return apiRequest<Collection>(
        `/collections/${id}`,
        {
            method: "PATCH",
            body: JSON.stringify(input)
        }
    );
}

export function deleteCollection(
    id: number
): Promise<void> {

    return apiRequest<void>(
        `/collections/${id}`,
        {
            method: "DELETE"
        }
    );
}

export function addCollectionItem(
    collectionId: number,
    mediaId: number
): Promise<CollectionDetails> {

    return apiRequest<CollectionDetails>(
        `/collections/${collectionId}/items`,
        {
            method: "POST",
            body: JSON.stringify({
                media_id: mediaId
            })
        }
    );
}

export function removeCollectionItem(
    collectionId: number,
    mediaId: number
): Promise<void> {

    return apiRequest<void>(
        `/collections/${collectionId}/items/${mediaId}`,
        {
            method: "DELETE"
        }
    );
}