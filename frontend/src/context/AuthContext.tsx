import {
    createContext,
    useEffect,
    useState
} from "react";

import type { ReactNode } from "react";

import {
    loginUser,
    registerUser,
    getCurrentUser
} from "../services/auth.service";

import {
    ApiError,
    TOKEN_KEY
} from "../services/api";

import type {
    User,
    LoginInput,
    RegisterInput,
    AuthResponse
} from "../types/auth.types";

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    isAuthenticated: boolean;
    sessionError: string | null;
    login: (input: LoginInput) => Promise<void>;
    register: (input: RegisterInput) => Promise<void>;
    logout: () => void;
    retrySession: () => void;
}

export const AuthContext =
    createContext<AuthContextValue | undefined>(
        undefined
    );

export function AuthProvider({
    children
}: {
    children: ReactNode;
}) {

    const [user, setUser] =
        useState<User | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [sessionError, setSessionError] =
        useState<string | null>(null);

    const [retryCount, setRetryCount] =
        useState(0);

    useEffect(() => {

        const controller = new AbortController();

        const restoreSession = async () => {

            const token =
                localStorage.getItem(TOKEN_KEY);

            setSessionError(null);

            if (!token) {
                setUser(null);
                setLoading(false);
                return;
            }

            try {

                setLoading(true);

                const currentUser =
                    await getCurrentUser(
                        controller.signal
                    );

                if (!controller.signal.aborted) {
                    setUser(currentUser);
                }

            } catch (error) {

                if (controller.signal.aborted) {
                    return;
                }

                setUser(null);

                if (
                    error instanceof ApiError &&
                    (
                        error.statusCode === 401 ||
                        error.statusCode === 404
                    )
                ) {
                    localStorage.removeItem(TOKEN_KEY);
                } else {
                    setSessionError(
                        "Unable to restore your session. Please try again."
                    );
                }

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false);
                }

            }
        };

        void restoreSession();

        return () => controller.abort();

    }, [retryCount]);

    useEffect(() => {

        const handleUnauthorized = () => {
            setUser(null);
            setSessionError(null);
            setLoading(false);
        };

        const handleStorage = (event: StorageEvent) => {

            if (
                event.key === TOKEN_KEY ||
                event.key === null
            ) {
                setUser(null);
                setLoading(true);
                setRetryCount(count => count + 1);
            }
        };

        window.addEventListener(
            "mymedia:unauthorized",
            handleUnauthorized
        );

        window.addEventListener(
            "storage",
            handleStorage
        );

        return () => {

            window.removeEventListener(
                "mymedia:unauthorized",
                handleUnauthorized
            );

            window.removeEventListener(
                "storage",
                handleStorage
            );
        };

    }, []);

    const saveSession = (result: AuthResponse) => {

        localStorage.setItem(
            TOKEN_KEY,
            result.token
        );

        setUser(result.user);
        setSessionError(null);
    };

    const login = async (input: LoginInput) => {

        const result = await loginUser(input);

        saveSession(result);
    };

    const register = async (input: RegisterInput) => {

        const result = await registerUser(input);

        saveSession(result);
    };

    const logout = () => {

        localStorage.removeItem(TOKEN_KEY);

        setUser(null);
        setSessionError(null);
        setLoading(false);
    };

    const retrySession = () => {
        setLoading(true);
        setRetryCount(count => count + 1);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: user !== null,
                sessionError,
                login,
                register,
                logout,
                retrySession
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}