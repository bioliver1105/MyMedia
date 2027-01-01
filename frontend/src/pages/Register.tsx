import { useState } from "react";
import type { FormEvent } from "react";

import { Link } from "react-router-dom";

import {
    Film,
    LoaderCircle,
    AlertCircle,
    Eye,
    EyeOff
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";

const inputClass =
    "w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-violet-500";

function Register() {

    const { register } = useAuth();

    const [username, setUsername] = useState("");
    const [displayName, setDisplayName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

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

        setError(null);

        if (password !== confirmPassword) {
            setError("Passwords do not match");
            return;
        }

        if (
            password.length < 8 ||
            new TextEncoder().encode(password).length > 72
        ) {
            setError(
                "Password must contain at least 8 characters and no more than 72 UTF-8 bytes"
            );
            return;
        }

        try {

            setLoading(true);

            await register({
                username,
                email,
                password,
                display_name:
                    displayName.trim() || username
            });

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Unable to create account"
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
                        Build your personal entertainment library.
                    </p>

                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">

                    <h2 className="text-2xl font-semibold">
                        Create an account
                    </h2>

                    <p className="mb-6 mt-2 text-sm text-zinc-400">
                        Start your MyMedia journey.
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
                        className="space-y-4"
                    >

                        <div>

                            <label
                                htmlFor="username"
                                className="mb-2 block text-sm font-medium"
                            >
                                Username
                            </label>

                            <input
                                id="username"
                                autoComplete="username"
                                required
                                minLength={3}
                                maxLength={50}
                                pattern="[a-zA-Z0-9_]{3,50}"
                                value={username}
                                onChange={e =>
                                    setUsername(e.target.value)
                                }
                                placeholder="Choose a username"
                                className={inputClass}
                            />

                        </div>

                        <div>

                            <label
                                htmlFor="displayName"
                                className="mb-2 block text-sm font-medium"
                            >
                                Display name
                            </label>

                            <input
                                id="displayName"
                                autoComplete="nickname"
                                maxLength={100}
                                value={displayName}
                                onChange={e =>
                                    setDisplayName(e.target.value)
                                }
                                placeholder="Your name (optional)"
                                className={inputClass}
                            />

                        </div>

                        <div>

                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-medium"
                            >
                                Email address
                            </label>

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
                                className={inputClass}
                            />

                        </div>

                        <div>

                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-medium"
                            >
                                Password
                            </label>

                            <div className="relative">

                                <input
                                    id="password"
                                    type={showPassword
                                        ? "text"
                                        : "password"
                                    }
                                    autoComplete="new-password"
                                    required
                                    minLength={8}
                                    maxLength={72}
                                    value={password}
                                    onChange={e =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="At least 8 characters"
                                    className={`${inputClass} pr-12`}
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

                        <div>

                            <label
                                htmlFor="confirmPassword"
                                className="mb-2 block text-sm font-medium"
                            >
                                Confirm password
                            </label>

                            <input
                                id="confirmPassword"
                                type={showPassword
                                    ? "text"
                                    : "password"
                                }
                                autoComplete="new-password"
                                required
                                value={confirmPassword}
                                onChange={e =>
                                    setConfirmPassword(e.target.value)
                                }
                                placeholder="Confirm your password"
                                className={inputClass}
                            />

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
                                ? "Creating account..."
                                : "Create account"
                            }

                        </button>

                    </form>

                    <p className="mt-6 text-center text-sm text-zinc-400">

                        Already have an account?{" "}

                        <Link
                            to="/login"
                            className="font-medium text-violet-400 hover:text-violet-300"
                        >
                            Sign in
                        </Link>

                    </p>

                </div>

            </div>

        </div>
    );
}

export default Register;