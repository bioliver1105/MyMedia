BEGIN;

ALTER TABLE user_libraries
ADD COLUMN rating SMALLINT,
ADD COLUMN notes TEXT,
ADD COLUMN started_at TIMESTAMPTZ,
ADD COLUMN finished_at TIMESTAMPTZ;

ALTER TABLE user_libraries
ADD CONSTRAINT valid_rating
CHECK (rating BETWEEN 1 AND 10);

CREATE INDEX IF NOT EXISTS idx_library_user_status
ON user_libraries(user_id, status);

CREATE INDEX IF NOT EXISTS idx_library_user_favourites
ON user_libraries(user_id)
WHERE is_favourite = TRUE;

COMMIT;