import { useState } from "react";
import type { FormEvent } from "react";

import { Link } from "react-router-dom";

import {
    Film,
    Mail,
    Lock,
    Eye,
    EyeOff,
    LoaderCircle,
    AlertCircle
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

function Login() {

    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {

        event.preventDefault();

        if (loading) return;

        try {

            setLoading(true);
            setError(null);

            await login({
                email,
                password
            });

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to log in"
            );

        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-6 py-12 text-white">

            <div className="w-full max-w-md">

                <div className="mb-8 text-center">

                    <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-600/20 text-violet-400">
                        <Film size={32} />
                    </div>

                    <h1 className="text-3xl font-bold">
                        My<span className="text-violet-500">Media</span>
                    </h1>

                    <p className="mt-2 text-zinc-400">
                        Your entertainment, all in one place.
                    </p>

                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">

                    <h2 className="text-2xl font-semibold">
                        Welcome back
                    </h2>

                    <p className="mb-6 mt-2 text-sm text-zinc-400">
                        Sign in to your account.
                    </p>

                    {error && (
                        <div
                            role="alert"
                            className="mb-5 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
                        >
                            <AlertCircle
                                size={18}
                                className="shrink-0"
                            />
                            {error}
                        </div>
                    )}

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >

                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-medium"
                            >
                                Email address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                                />

                                <input
                                    id="email"
                                    type="email"
                                    autoComplete="email"
                                    required
                                    maxLength={255}
                                    value={email}
                                    onChange={e =>
                                        setEmail(e.target.value)
                                    }
                                    placeholder="you@example.com"
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-3 pl-12 pr-4 text-sm outline-none focus:border-violet-500"
                                />

                            </div>
                        </div>

                        <div>

                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-medium"
                            >
                                Password
                            </label>

                            <div className="relative">

                                <Lock
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
                                />

                                <input
                                    id="password"
                                    type={showPassword
                                        ? "text"
                                        : "password"
                                    }
                                    autoComplete="current-password"
                                    required
                                    value={password}
                                    onChange={e =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="Enter your password"
                                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-3 pl-12 pr-12 text-sm outline-none focus:border-violet-500"
                                />

                                <button
                                    type="button"
                                    aria-label={showPassword
                                        ? "Hide password"
                                        : "Show password"
                                    }
                                    onClick={() =>
                                        setShowPassword(value => !value)
                                    }
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />
                                    }
                                </button>

                            </div>

                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 font-semibold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
                        >

                            {loading && (
                                <LoaderCircle
                                    size={18}
                                    className="animate-spin"
                                />
                            )}

                            {loading
                                ? "Signing in..."
                                : "Sign in"
                            }

                        </button>

                    </form>

                    <p className="mt-6 text-center text-sm text-zinc-400">

                        Don't have an account?{" "}

                        <Link
                            to="/register"
                            className="font-medium text-violet-400 hover:text-violet-300"
                        >
                            Create account
                        </Link>

                    </p>

                </div>

            </div>

        </div>
    );
}

export default Login;