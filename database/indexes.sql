CREATE INDEX IF NOT EXISTS idx_media_title
ON media_items(title);

CREATE INDEX IF NOT EXISTS idx_media_type
ON media_items(media_type);

CREATE INDEX IF NOT EXISTS idx_media_release_date
ON media_items(release_date);

CREATE INDEX IF NOT EXISTS idx_library_user_status
ON user_libraries(user_id, status);

CREATE INDEX IF NOT EXISTS idx_library_media
ON user_libraries(media_id);

CREATE INDEX IF NOT EXISTS idx_reviews_media
ON reviews(media_id);

CREATE INDEX IF NOT EXISTS idx_media_genres_genre
ON media_genres(genre_id);

CREATE INDEX IF NOT EXISTS idx_collection_items_media
ON collection_items(media_id);

CREATE INDEX IF NOT EXISTS idx_activity_user_date
ON activity_history(user_id, activity_date DESC);

CREATE INDEX IF NOT EXISTS idx_activity_media
ON activity_history(media_id);