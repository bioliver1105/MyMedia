import { apiRequest } from "./api";

import type {
    ActivityQueryOptions,
    ActivityResponse
} from "../types/activity.types";

export function getActivityHistory(
    options: ActivityQueryOptions = {},
    signal?: AbortSignal
): Promise<ActivityResponse> {

    const params = new URLSearchParams();

    Object.entries(options).forEach(
        ([key, value]) => {

            if (
                value !== undefined &&
                value !== ""
            ) {
                params.set(
                    key,
                    String(value)
                );
            }

        }
    );

    const query = params.toString();

    const endpoint = query
        ? `/activity?${query}`
        : "/activity";

    return apiRequest<ActivityResponse>(
        endpoint,
        { signal }
    );
}