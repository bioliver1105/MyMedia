INSERT INTO users (
    username,
    email,
    password_hash,
    display_name
)
VALUES
('oliver', 'oliver@example.com', 'test_hash_1', 'Oliver'),
('sam', 'sam@example.com', 'test_hash_2', 'Sam'),
('ben', 'ben@example.com', 'test_hash_3', 'Ben')
ON CONFLICT (username) DO NOTHING;

INSERT INTO media_items (
    title,
    media_type,
    description,
    release_date
)
VALUES
    (
        'Interstellar',
        'movie',
        'A journey through space to save humanity.',
        '2014-11-07'
    ),
    (
        'Dune',
        'movie',
        'A young heir faces his destiny on a desert planet.',
        '2021-10-22'
    ),
    (
        'Dune: Part Two',
        'movie',
        'Paul Atreides continues his journey on Arrakis.',
        '2024-03-01'
    ),
    (
        'Breaking Bad',
        'tv',
        'A chemistry teacher enters the criminal world.',
        '2008-01-20'
    ),
    (
        'Inception',
        'movie',
        'A thief enters dreams to manipulate ideas.',
        '2010-07-16'
    ),
    (
        'Oppenheimer',
        'movie',
        'The story of J. Robert Oppenheimer.',
        '2023-07-21'
    ),
    (
        'Stranger Things',
        'tv',
        'Supernatural mysteries unfold in a small town.',
        '2016-07-15'
    ),
    (
        'The Dark Knight',
        'movie',
        'Batman faces a dangerous criminal mastermind.',
        '2008-07-18'
    );

INSERT INTO genres (name)
VALUES
    ('Science Fiction'),
    ('Action'),
    ('Adventure'),
    ('Drama'),
    ('Thriller'),
    ('Crime'),
    ('Horror'),
    ('Biography');

INSERT INTO media_genres (media_id, genre_id)
VALUES
    (1, 1),
    (1, 3),
    (1, 4),
    (2, 1),
    (2, 2),
    (2, 3),
    (3, 1),
    (3, 2),
    (3, 3),
    (4, 4),
    (4, 6),
    (5, 1),
    (5, 5),
    (6, 4),
    (6, 8),
    (7, 1),
    (7, 7),
    (8, 2),
    (8, 6);

INSERT INTO user_libraries (
    user_id,
    media_id,
    status,
    is_favourite
)
VALUES
    (1, 1, 'completed', TRUE),
    (1, 2, 'completed', TRUE),
    (1, 3, 'planned', FALSE),
    (1, 4, 'in_progress', FALSE),
    (1, 5, 'completed', TRUE),
    (1, 6, 'planned', FALSE),
    (2, 1, 'completed', FALSE),
    (2, 4, 'completed', TRUE),
    (3, 7, 'in_progress', TRUE),
    (3, 8, 'completed', FALSE);

INSERT INTO reviews (
    user_id,
    media_id,
    rating,
    review_text
)
VALUES
    (1, 1, 10, 'One of my favourite science fiction movies.'),
    (1, 2, 9, 'Amazing visuals and atmosphere.'),
    (1, 5, 9, 'A brilliant and creative concept.'),
    (2, 1, 8, 'Great movie with emotional moments.'),
    (2, 4, 10, 'Excellent storytelling.'),
    (3, 8, 9, 'One of the best superhero movies.');


INSERT INTO collections (
    user_id,
    name,
    description
)
VALUES
    (1, 'Favourite Sci-Fi', 'My favourite science fiction movies.'),
    (1, 'Weekend Watchlist', 'Movies to watch during the weekend.'),
    (2, 'Favourite TV Shows', 'My favourite television series.');

INSERT INTO collection_items (
    collection_id,
    media_id
)
VALUES
    (1, 1),
    (1, 2),
    (1, 5),
    (2, 3),
    (2, 6),
    (3, 4);

INSERT INTO activity_history (
    user_id,
    media_id,
    activity_type,
    duration_minutes
)
VALUES
    (1, 1, 'completed', 169),
    (1, 2, 'completed', 155),
    (1, 5, 'completed', 148),
    (1, 4, 'started', 47),
    (2, 1, 'completed', 169),
    (3, 8, 'completed', 152);