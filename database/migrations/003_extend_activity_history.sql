BEGIN;

-- ============================================
-- 1. EXTEND ACTIVITY HISTORY TABLE
-- ============================================

ALTER TABLE activity_history
    ALTER COLUMN media_id DROP NOT NULL;

ALTER TABLE activity_history
    ADD COLUMN IF NOT EXISTS media_title TEXT,
    ADD COLUMN IF NOT EXISTS collection_id INTEGER,
    ADD COLUMN IF NOT EXISTS collection_name TEXT,
    ADD COLUMN IF NOT EXISTS details JSONB
        NOT NULL DEFAULT '{}'::jsonb;


-- Preserve titles for existing activity records

UPDATE activity_history ah
SET media_title = m.title
FROM media_items m
WHERE ah.media_id = m.id
AND ah.media_title IS NULL;


-- Preserve history when catalogue media is deleted

ALTER TABLE activity_history
    DROP CONSTRAINT IF EXISTS activity_history_media_id_fkey;

ALTER TABLE activity_history
    ADD CONSTRAINT activity_history_media_id_fkey
    FOREIGN KEY (media_id)
    REFERENCES media_items(id)
    ON DELETE SET NULL;


-- Extend supported activity types

ALTER TABLE activity_history
    DROP CONSTRAINT IF EXISTS activity_history_activity_type_check;

ALTER TABLE activity_history
    ADD CONSTRAINT activity_history_activity_type_check
    CHECK (
        activity_type IN (
            'added',
            'started',
            'completed',
            'rewatched',
            'reviewed',
            'dropped',
            'removed',
            'status_changed',
            'rating_changed',
            'favourite_added',
            'favourite_removed',
            'collection_created',
            'collection_updated',
            'collection_deleted',
            'collection_item_added',
            'collection_item_removed'
        )
    );


-- ============================================
-- 2. INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_activity_history_user_date
ON activity_history (
    user_id,
    activity_date DESC,
    id DESC
);

CREATE INDEX IF NOT EXISTS idx_activity_history_user_type
ON activity_history (
    user_id,
    activity_type
);

CREATE INDEX IF NOT EXISTS idx_activity_history_media
ON activity_history (media_id);


-- ============================================
-- 3. REUSABLE ACTIVITY LOGGING FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION log_activity(
    p_user_id INTEGER,
    p_media_id INTEGER,
    p_activity_type TEXT,
    p_collection_id INTEGER DEFAULT NULL,
    p_collection_name TEXT DEFAULT NULL,
    p_details JSONB DEFAULT '{}'::jsonb
)
RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
    v_media_title TEXT;
    v_media_id INTEGER;
BEGIN

    -- Skip events caused by account deletion

    IF NOT EXISTS (
        SELECT 1
        FROM users
        WHERE id = p_user_id
    ) THEN
        RETURN;
    END IF;

    IF p_media_id IS NOT NULL THEN

        SELECT id, title
        INTO v_media_id, v_media_title
        FROM media_items
        WHERE id = p_media_id;

    END IF;

    INSERT INTO activity_history (
        user_id,
        media_id,
        media_title,
        activity_type,
        collection_id,
        collection_name,
        details
    )
    VALUES (
        p_user_id,
        v_media_id,
        v_media_title,
        p_activity_type,
        p_collection_id,
        p_collection_name,
        p_details
    );

END;
$$;


-- ============================================
-- 4. LIBRARY ACTIVITY TRIGGER FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION track_library_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN

    IF TG_OP = 'INSERT' THEN

        PERFORM log_activity(
            NEW.user_id,
            NEW.media_id,
            'added'
        );

        RETURN NEW;

    ELSIF TG_OP = 'DELETE' THEN

        -- Skip automatic catalogue deletion cascades

        IF EXISTS (
            SELECT 1
            FROM media_items
            WHERE id = OLD.media_id
        ) THEN

            PERFORM log_activity(
                OLD.user_id,
                OLD.media_id,
                'removed'
            );

        END IF;

        RETURN OLD;

    ELSIF TG_OP = 'UPDATE' THEN

        -- Status changes

        IF OLD.status IS DISTINCT FROM NEW.status THEN

            PERFORM log_activity(
                NEW.user_id,
                NEW.media_id,
                CASE
                    WHEN NEW.status = 'completed'
                        THEN 'completed'
                    WHEN NEW.status = 'in_progress'
                        THEN 'started'
                    WHEN NEW.status = 'dropped'
                        THEN 'dropped'
                    ELSE 'status_changed'
                END,
                NULL,
                NULL,
                jsonb_build_object(
                    'old_status', OLD.status,
                    'new_status', NEW.status
                )
            );

        END IF;


        -- Rating changes

        IF OLD.rating IS DISTINCT FROM NEW.rating THEN

            PERFORM log_activity(
                NEW.user_id,
                NEW.media_id,
                'rating_changed',
                NULL,
                NULL,
                jsonb_build_object(
                    'old_rating', OLD.rating,
                    'new_rating', NEW.rating
                )
            );

        END IF;


        -- Favourite changes

        IF OLD.is_favourite
            IS DISTINCT FROM NEW.is_favourite THEN

            PERFORM log_activity(
                NEW.user_id,
                NEW.media_id,
                CASE
                    WHEN NEW.is_favourite
                        THEN 'favourite_added'
                    ELSE 'favourite_removed'
                END
            );

        END IF;

        RETURN NEW;

    END IF;

    RETURN NULL;

END;
$$;


-- ============================================
-- 5. COLLECTION ACTIVITY TRIGGER FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION track_collection_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN

    IF TG_OP = 'INSERT' THEN

        PERFORM log_activity(
            NEW.user_id,
            NULL,
            'collection_created',
            NEW.id,
            NEW.name
        );

        RETURN NEW;

    ELSIF TG_OP = 'UPDATE' THEN

        IF OLD.name IS DISTINCT FROM NEW.name
            OR OLD.description
                IS DISTINCT FROM NEW.description
            OR OLD.is_public
                IS DISTINCT FROM NEW.is_public THEN

            PERFORM log_activity(
                NEW.user_id,
                NULL,
                'collection_updated',
                NEW.id,
                NEW.name,
                jsonb_build_object(
                    'old_name', OLD.name,
                    'new_name', NEW.name,
                    'description_changed',
                        OLD.description
                        IS DISTINCT FROM NEW.description,
                    'visibility_changed',
                        OLD.is_public
                        IS DISTINCT FROM NEW.is_public
                )
            );

        END IF;

        RETURN NEW;

    ELSIF TG_OP = 'DELETE' THEN

        PERFORM log_activity(
            OLD.user_id,
            NULL,
            'collection_deleted',
            OLD.id,
            OLD.name
        );

        RETURN OLD;

    END IF;

    RETURN NULL;

END;
$$;


-- ============================================
-- 6. COLLECTION ITEM TRIGGER FUNCTION
-- ============================================

CREATE OR REPLACE FUNCTION track_collection_item_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_user_id INTEGER;
    v_collection_name TEXT;
BEGIN

    IF TG_OP = 'INSERT' THEN

        SELECT user_id, name
        INTO v_user_id, v_collection_name
        FROM collections
        WHERE id = NEW.collection_id;

        IF FOUND THEN

            PERFORM log_activity(
                v_user_id,
                NEW.media_id,
                'collection_item_added',
                NEW.collection_id,
                v_collection_name
            );

        END IF;

        RETURN NEW;

    ELSIF TG_OP = 'DELETE' THEN

        SELECT user_id, name
        INTO v_user_id, v_collection_name
        FROM collections
        WHERE id = OLD.collection_id;

        -- Skip cascades when the collection or media
        -- itself has been deleted

        IF FOUND AND EXISTS (
            SELECT 1
            FROM media_items
            WHERE id = OLD.media_id
        ) THEN

            PERFORM log_activity(
                v_user_id,
                OLD.media_id,
                'collection_item_removed',
                OLD.collection_id,
                v_collection_name
            );

        END IF;

        RETURN OLD;

    END IF;

    RETURN NULL;

END;
$$;


-- ============================================
-- 7. INSTALL TRIGGERS
-- ============================================

DROP TRIGGER IF EXISTS trg_library_activity
ON user_libraries;

CREATE TRIGGER trg_library_activity
AFTER INSERT OR UPDATE OR DELETE
ON user_libraries
FOR EACH ROW
EXECUTE FUNCTION track_library_activity();


DROP TRIGGER IF EXISTS trg_collection_activity
ON collections;

CREATE TRIGGER trg_collection_activity
AFTER INSERT OR UPDATE OR DELETE
ON collections
FOR EACH ROW
EXECUTE FUNCTION track_collection_activity();


DROP TRIGGER IF EXISTS trg_collection_item_activity
ON collection_items;

CREATE TRIGGER trg_collection_item_activity
AFTER INSERT OR DELETE
ON collection_items
FOR EACH ROW
EXECUTE FUNCTION track_collection_item_activity();


COMMIT;