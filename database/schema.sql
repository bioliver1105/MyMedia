CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    display_name VARCHAR(100),
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE media_items (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    media_type VARCHAR(20) NOT NULL,
    description TEXT,
    release_date DATE,
    poster_url TEXT,
    external_id VARCHAR(100),
    external_source VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valid_media_type CHECK (
        media_type IN (
            'movie',
            'tv',
            'book',
            'music',
            'game'
        )
    ),

    CONSTRAINT unique_external_media
    UNIQUE (external_source, media_type, external_id)
);

CREATE TABLE user_libraries (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id INTEGER NOT NULL,
    media_id INTEGER NOT NULL,

    status VARCHAR(20) NOT NULL DEFAULT 'planned',
    is_favourite BOOLEAN NOT NULL DEFAULT FALSE,
    added_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE,

    FOREIGN KEY (media_id)
    REFERENCES media_items(id)
    ON DELETE CASCADE,

    CONSTRAINT valid_status CHECK (
        status IN (
            'planned',
            'in_progress',
            'completed',
            'on_hold',
            'dropped'
        )
    ),

    UNIQUE (user_id, media_id)
);

CREATE TABLE reviews (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL,
    media_id INTEGER NOT NULL,
    rating INTEGER NOT NULL,
    review_text TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,

    FOREIGN KEY (media_id)
    REFERENCES media_items(id) ON DELETE CASCADE,

    UNIQUE (user_id, media_id),

    CHECK (rating BETWEEN 1 AND 10)
);

CREATE TABLE genres (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE media_genres (
    media_id INTEGER NOT NULL,
    genre_id INTEGER NOT NULL,

    PRIMARY KEY (media_id, genre_id),

    FOREIGN KEY (media_id)
    REFERENCES media_items(id) ON DELETE CASCADE,

    FOREIGN KEY (genre_id)
    REFERENCES genres(id) ON DELETE CASCADE
);

CREATE TABLE collections (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    is_public BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,

    UNIQUE (user_id, name)
);

CREATE TABLE collection_items (
    collection_id INTEGER NOT NULL,
    media_id INTEGER NOT NULL,
    added_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (collection_id, media_id),

    FOREIGN KEY (collection_id)
    REFERENCES collections(id) ON DELETE CASCADE,

    FOREIGN KEY (media_id)
    REFERENCES media_items(id) ON DELETE CASCADE
);

CREATE TABLE activity_history (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id INTEGER NOT NULL,
    media_id INTEGER NOT NULL,
    activity_type VARCHAR(30) NOT NULL,
    duration_minutes INTEGER,
    activity_date TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
    REFERENCES users(id) ON DELETE CASCADE,

    FOREIGN KEY (media_id)
    REFERENCES media_items(id) ON DELETE CASCADE,

    CHECK (
        activity_type IN (
            'added',
            'started',
            'completed',
            'rewatched',
            'reviewed',
            'dropped'
        )
    ),

    CHECK (duration_minutes >= 0)
);