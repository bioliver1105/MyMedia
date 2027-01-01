import type { MediaItem } from "../types/media.types";

const defaults = {
    poster_url: null,
    external_id: null,
    external_source: null,
    created_at: "2026-12-22T00:00:00.000Z"
};

export const mockMedia: MediaItem[] = [
    {
        ...defaults,
        id: 1,
        title: "Interstellar",
        media_type: "movie",
        description: "A journey through space to save humanity.",
        release_date: "2014-11-07"
    },
    {
        ...defaults,
        id: 2,
        title: "Dune",
        media_type: "movie",
        description: "A young heir faces his destiny on a desert planet.",
        release_date: "2021-10-22"
    },
    {
        ...defaults,
        id: 3,
        title: "Dune: Part Two",
        media_type: "movie",
        description: "Paul Atreides continues his journey on Arrakis.",
        release_date: "2024-03-01"
    },
    {
        ...defaults,
        id: 4,
        title: "Breaking Bad",
        media_type: "tv",
        description: "A chemisty teacher enters the criminal world.",
        release_date: "2008-01-20"
    },
     {
        ...defaults,
        id: 5,
        title: "Inception",
        media_type: "movie",
        description: "A thief enters dreams to manipulate ideas.",
        release_date: "2010-07-16"
    },
    {
        ...defaults,
        id: 6,
        title: "Oppenheimer",
        media_type: "movie",
        description: "The story of J. Robert Oppenheimer.",
        release_date: "2023-07-21"
    },
    {
        ...defaults,
        id: 7,
        title: "Stranger Things",
        media_type: "tv",
        description: "Supernatural mysteries unfold in a small town.",
        release_date: "2016-07-15"
    },
    {
        ...defaults,
        id: 8,
        title: "The Dark Knight",
        media_type: "movie",
        description: "Batman faces a dangerous criminal mastermind.",
        release_date: "2008-07-18"
    }
];