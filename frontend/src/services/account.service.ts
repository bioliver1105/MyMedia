import { apiRequest } from "./api";

import type {
    AccountProfile,
    UpdateProfileInput,
    ChangePasswordInput
} from "../types/account.types";

export function getProfile(
    signal?: AbortSignal
): Promise<AccountProfile> {

    return apiRequest<AccountProfile>(
        "/account",
        { signal }
    );
}

export function updateProfile(
    input: UpdateProfileInput
): Promise<AccountProfile> {

    return apiRequest<AccountProfile>(
        "/account",
        {
            method: "PATCH",
            body: JSON.stringify(input)
        }
    );
}

export function changePassword(
    input: ChangePasswordInput
): Promise<{ message: string }> {

    return apiRequest<{ message: string }>(
        "/account/password",
        {
            method: "PATCH",
            body: JSON.stringify(input)
        }
    );
}