import type { MediaType } from "./media.types";

export interface StatisticsOverview {
    total_media: number;
    planned: number;
    in_progress: number;
    completed: number;
    on_hold: number;
    dropped: number;
    favourites: number;
    collections: number;
    rated_media: number;
    average_rating: number | null;
}

export interface MediaDistribution {
    media_type: MediaType;
    count: number;
}

export interface RatingDistribution {
    rating: number;
    count: number;
}

export interface MonthlyActivity {
    month: string;
    added: number;
    completed: number;
}

export interface StatisticsMediaItem {
    media_id: number;
    title: string;
    media_type: MediaType;
    poster_url: string | null;
    release_date: string | null;
    status: string;
    rating: number | null;
    is_favourite: boolean;
    added_at: string;
}

export interface UserStatistics {
    overview: StatisticsOverview;
    media_distribution: MediaDistribution[];
    rating_distribution: RatingDistribution[];
    monthly_activity: MonthlyActivity[];
    recently_added: StatisticsMediaItem[];
    highest_rated: StatisticsMediaItem[];
}