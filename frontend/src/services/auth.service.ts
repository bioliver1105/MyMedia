import { apiRequest } from "./api";

import type {
    User,
    RegisterInput,
    LoginInput,
    AuthResponse
} from "../types/auth.types";

export function registerUser(
    input: RegisterInput
): Promise<AuthResponse> {

    return apiRequest<AuthResponse>(
        "/auth/register",
        {
            method: "POST",
            body: JSON.stringify(input)
        }
    );
}

export function loginUser(
    input: LoginInput
): Promise<AuthResponse> {

    return apiRequest<AuthResponse>(
        "/auth/login",
        {
            method: "POST",
            body: JSON.stringify(input)
        }
    );
}

export function getCurrentUser(
    signal?: AbortSignal
): Promise<User> {

    return apiRequest<User>(
        "/auth/me",
        { signal }
    );
}