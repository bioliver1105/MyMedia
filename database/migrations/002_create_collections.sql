BEGIN;

CREATE INDEX IF NOT EXISTS idx_collection_items_media_id
ON collection_items(media_id);

COMMIT;
