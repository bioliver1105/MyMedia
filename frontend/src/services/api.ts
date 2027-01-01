const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:3000/api";

export const TOKEN_KEY = "mymedia_token";

export class ApiError extends Error {
    statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);
        this.name = "ApiError";
        this.statusCode = statusCode;
    }
}

export async function apiRequest<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {

    const headers = new Headers(options.headers);

    const token = localStorage.getItem(TOKEN_KEY);

    if (token && !headers.has("Authorization")) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    if (options.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        {
            ...options,
            headers
        }
    );

    if (!response.ok) {

        const errorData = await response
            .json()
            .catch(() => null);

        if (
            response.status === 401 &&
            token &&
            localStorage.getItem(TOKEN_KEY) === token &&
            endpoint !== "/auth/login" &&
            endpoint !== "/auth/register"
        ) {
            localStorage.removeItem(TOKEN_KEY);

            window.dispatchEvent(
                new Event("mymedia:unauthorized")
            );
        }

        throw new ApiError(
            errorData?.message || "Something went wrong",
            response.status
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return await response.json() as T;
}