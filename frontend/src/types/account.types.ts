export interface AccountProfile {
    id: number;
    username: string;
    email: string;
    display_name: string | null;
    avatar_url: string | null;
    created_at: string;
}

export interface UpdateProfileInput {
    display_name: string | null;
    avatar_url: string | null;
}

export interface ChangePasswordInput {
    current_password: string;
    new_password: string;
}