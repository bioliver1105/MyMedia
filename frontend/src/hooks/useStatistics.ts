import { useEffect, useState } from "react";

import { getStatistics } from "../services/statistics.service";

import type {
    UserStatistics
} from "../types/statistics.types";

export function useStatistics() {

    const [statistics, setStatistics] =
        useState<UserStatistics | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [retryCount, setRetryCount] =
        useState(0);

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setError(null);

        getStatistics(controller.signal)
            .then(data => {

                if (!controller.signal.aborted) {
                    setStatistics(data);
                }

            })
            .catch(error => {

                if (!controller.signal.aborted) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load statistics"
                    );
                }

            })
            .finally(() => {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            });

        return () => controller.abort();

    }, [retryCount]);

    function retry() {
        setRetryCount(previous => previous + 1);
    }

    return {
        statistics,
        loading,
        error,
        retry
    };
}