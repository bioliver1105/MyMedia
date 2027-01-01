import { apiRequest } from "./api";

import type {
    UserStatistics
} from "../types/statistics.types";

export function getStatistics(
    signal?: AbortSignal
): Promise<UserStatistics> {

    return apiRequest<UserStatistics>(
        "/statistics",
        { signal }
    );
}
