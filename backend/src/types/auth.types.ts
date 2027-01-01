export interface User {
    id: number;
    username: string;
    email: string;
    display_name: string | null;
    avatar_url: string | null;
    created_at: string;
}

export interface UserWithPassword extends User {
    password_hash: string;
}

export interface RegisterInput {
    username: string;
    email: string;
    password: string;
    display_name?: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface AuthResponse {
    user: User;
    token: string;
}