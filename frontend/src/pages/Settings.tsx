import { useEffect, useState } from "react";

import type { FormEvent } from "react";

import {
    User,
    Mail,
    LockKeyhole,
    CalendarDays,
    Save,
    ShieldCheck,
    LoaderCircle,
    AlertCircle,
    CheckCircle2,
    Eye,
    EyeOff
} from "lucide-react";

import {
    getProfile,
    updateProfile,
    changePassword
} from "../services/account.service";

import type {
    AccountProfile
} from "../types/account.types";

const INPUT_CLASS =
    "w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-violet-500 disabled:opacity-60";

function Feedback({
    error,
    message
}: {
    error: string | null;
    message: string | null;
}) {

    if (error) {

        return (
            <div
                role="alert"
                className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400"
            >
                <AlertCircle size={18} />
                {error}
            </div>
        );
    }

    if (message) {

        return (
            <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400"
            >
                <CheckCircle2 size={18} />
                {message}
            </div>
        );
    }

    return null;
}

export default function Settings() {

    const [profile, setProfile] =
        useState<AccountProfile | null>(null);

    const [loading, setLoading] =
        useState(true);

    const [loadError, setLoadError] =
        useState<string | null>(null);

    const [retryCount, setRetryCount] =
        useState(0);

    const [displayName, setDisplayName] =
        useState("");

    const [avatarUrl, setAvatarUrl] =
        useState("");

    const [failedAvatar, setFailedAvatar] =
        useState<string | null>(null);

    const [savingProfile, setSavingProfile] =
        useState(false);

    const [profileError, setProfileError] =
        useState<string | null>(null);

    const [profileMessage, setProfileMessage] =
        useState<string | null>(null);

    const [currentPassword, setCurrentPassword] =
        useState("");

    const [newPassword, setNewPassword] =
        useState("");

    const [confirmPassword, setConfirmPassword] =
        useState("");

    const [showPasswords, setShowPasswords] =
        useState(false);

    const [savingPassword, setSavingPassword] =
        useState(false);

    const [passwordError, setPasswordError] =
        useState<string | null>(null);

    const [passwordMessage, setPasswordMessage] =
        useState<string | null>(null);

    useEffect(() => {

        const controller = new AbortController();

        setLoading(true);
        setLoadError(null);

        getProfile(controller.signal)
            .then(data => {

                if (!controller.signal.aborted) {

                    setProfile(data);

                    setDisplayName(
                        data.display_name ?? ""
                    );

                    setAvatarUrl(
                        data.avatar_url ?? ""
                    );
                }

            })
            .catch(error => {

                if (!controller.signal.aborted) {

                    setLoadError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load profile"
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

    async function handleProfileSave(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        setSavingProfile(true);
        setProfileError(null);
        setProfileMessage(null);

        try {

            const updated = await updateProfile({
                display_name:
                    displayName.trim() || null,

                avatar_url:
                    avatarUrl.trim() || null
            });

            setProfile(updated);

            setDisplayName(
                updated.display_name ?? ""
            );

            setAvatarUrl(
                updated.avatar_url ?? ""
            );

            setProfileMessage(
                "Profile updated successfully."
            );

        } catch (error) {

            setProfileError(
                error instanceof Error
                    ? error.message
                    : "Failed to update profile"
            );

        } finally {

            setSavingProfile(false);
        }
    }

    async function handlePasswordSave(
        event: FormEvent<HTMLFormElement>
    ) {

        event.preventDefault();

        setPasswordError(null);
        setPasswordMessage(null);

        if (newPassword.length < 8) {

            setPasswordError(
                "Password must contain at least 8 characters."
            );

            return;
        }

        if (
            new TextEncoder().encode(newPassword).length > 72
        ) {

            setPasswordError(
                "Password must not exceed 72 UTF-8 bytes."
            );

            return;
        }

        if (newPassword !== confirmPassword) {

            setPasswordError(
                "Passwords do not match."
            );

            return;
        }

        setSavingPassword(true);

        try {

            const result = await changePassword({
                current_password: currentPassword,
                new_password: newPassword
            });

            setPasswordMessage(result.message);

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

        } catch (error) {

            setPasswordError(
                error instanceof Error
                    ? error.message
                    : "Failed to change password"
            );

        } finally {

            setSavingPassword(false);
        }
    }

    if (loading) {

        return (
            <div className="flex min-h-80 items-center justify-center">

                <LoaderCircle
                    size={28}
                    className="animate-spin text-violet-500"
                />

            </div>
        );
    }

    if (loadError || !profile) {

        return (
            <div className="flex min-h-80 flex-col items-center justify-center gap-4">

                <AlertCircle className="text-red-400" />

                <p className="text-zinc-400">
                    {loadError || "Unable to load profile"}
                </p>

                <button
                    onClick={() =>
                        setRetryCount(value => value + 1)
                    }
                    className="rounded-xl bg-violet-600 px-4 py-2 text-white"
                >
                    Try Again
                </button>

            </div>
        );
    }

    const memberSince = new Date(
        profile.created_at
    ).toLocaleDateString("en-NZ", {
        month: "long",
        year: "numeric"
    });

    return (

        <div className="mx-auto max-w-5xl space-y-8">

            <header>

                <h1 className="text-3xl font-bold text-white">
                    Settings
                </h1>

                <p className="mt-2 text-zinc-400">
                    Manage your profile and account security.
                </p>

            </header>

            {/* Account overview */}

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

                <div className="flex flex-wrap items-center gap-5">

                    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-violet-500/30 bg-violet-500/10">

                        {profile.avatar_url &&
                        profile.avatar_url !== failedAvatar ? (

                            <img
                                src={profile.avatar_url}
                                alt="Profile avatar"
                                referrerPolicy="no-referrer"
                                onError={() =>
                                    setFailedAvatar(profile.avatar_url)
                                }
                                className="h-full w-full object-cover"
                            />

                        ) : (

                            <span className="text-3xl font-bold text-violet-400">

                                {(profile.display_name ||
                                    profile.username)
                                    .charAt(0)
                                    .toUpperCase()}

                            </span>

                        )}

                    </div>

                    <div className="min-w-0">

                        <h2 className="break-words text-2xl font-bold text-white">

                            {profile.display_name ||
                                profile.username}

                        </h2>

                        <p className="mt-1 text-zinc-400">
                            @{profile.username}
                        </p>

                        <div className="mt-3 flex items-center gap-2 text-sm text-zinc-500">

                            <CalendarDays size={16} />

                            Member since {memberSince}

                        </div>

                    </div>

                </div>

            </section>

            {/* Profile settings */}

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

                <div className="mb-6 flex items-center gap-3">

                    <User className="text-violet-400" />

                    <div>

                        <h2 className="text-lg font-semibold text-white">
                            Personal Information
                        </h2>

                        <p className="text-sm text-zinc-500">
                            Customise your public-facing profile information.
                        </p>

                    </div>

                </div>

                <form
                    onSubmit={handleProfileSave}
                    className="space-y-5"
                >

                    <div className="grid gap-5 sm:grid-cols-2">

                        <label className="space-y-2">

                            <span className="text-sm text-zinc-300">
                                Username
                            </span>

                            <input
                                value={profile.username}
                                disabled
                                className={INPUT_CLASS}
                            />

                        </label>

                        <label className="space-y-2">

                            <span className="flex items-center gap-2 text-sm text-zinc-300">

                                <Mail size={14} />

                                Email Address

                            </span>

                            <input
                                value={profile.email}
                                disabled
                                className={INPUT_CLASS}
                            />

                        </label>

                    </div>

                    <label className="block space-y-2">

                        <span className="text-sm text-zinc-300">
                            Display Name
                        </span>

                        <input
                            value={displayName}
                            maxLength={100}
                            disabled={savingProfile}
                            onChange={event =>
                                setDisplayName(event.target.value)
                            }
                            placeholder="Your display name"
                            className={INPUT_CLASS}
                        />

                    </label>

                    <label className="block space-y-2">

                        <span className="text-sm text-zinc-300">
                            Avatar URL
                        </span>

                        <input
                            type="url"
                            value={avatarUrl}
                            maxLength={2048}
                            disabled={savingProfile}
                            onChange={event =>
                                setAvatarUrl(event.target.value)
                            }
                            placeholder="https://example.com/avatar.jpg"
                            className={INPUT_CLASS}
                        />

                        <span className="text-xs text-zinc-500">
                            Enter an HTTPS image URL or leave blank.
                        </span>

                    </label>

                    <Feedback
                        error={profileError}
                        message={profileMessage}
                    />

                    <button
                        type="submit"
                        disabled={savingProfile}
                        className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
                    >

                        {savingProfile ? (
                            <LoaderCircle
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <Save size={17} />
                        )}

                        Save Changes

                    </button>

                </form>

            </section>

            {/* Password settings */}

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

                <div className="mb-6 flex items-center gap-3">

                    <LockKeyhole className="text-violet-400" />

                    <div>

                        <h2 className="text-lg font-semibold text-white">
                            Change Password
                        </h2>

                        <p className="text-sm text-zinc-500">
                            Keep your account secure.
                        </p>

                    </div>

                </div>

                <form
                    onSubmit={handlePasswordSave}
                    className="space-y-5"
                >

                    <label className="block space-y-2">

                        <span className="text-sm text-zinc-300">
                            Current Password
                        </span>

                        <input
                            type={showPasswords ? "text" : "password"}
                            autoComplete="current-password"
                            value={currentPassword}
                            disabled={savingPassword}
                            onChange={event =>
                                setCurrentPassword(event.target.value)
                            }
                            required
                            className={INPUT_CLASS}
                        />

                    </label>

                    <label className="block space-y-2">

                        <span className="text-sm text-zinc-300">
                            New Password
                        </span>

                        <input
                            type={showPasswords ? "text" : "password"}
                            autoComplete="new-password"
                            value={newPassword}
                            disabled={savingPassword}
                            onChange={event =>
                                setNewPassword(event.target.value)
                            }
                            minLength={8}
                            required
                            className={INPUT_CLASS}
                        />

                    </label>

                    <label className="block space-y-2">

                        <span className="text-sm text-zinc-300">
                            Confirm New Password
                        </span>

                        <input
                            type={showPasswords ? "text" : "password"}
                            autoComplete="new-password"
                            value={confirmPassword}
                            disabled={savingPassword}
                            onChange={event =>
                                setConfirmPassword(event.target.value)
                            }
                            required
                            className={INPUT_CLASS}
                        />

                    </label>

                    <button
                        type="button"
                        onClick={() =>
                            setShowPasswords(value => !value)
                        }
                        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white"
                    >

                        {showPasswords ? (
                            <EyeOff size={16} />
                        ) : (
                            <Eye size={16} />
                        )}

                        {showPasswords
                            ? "Hide passwords"
                            : "Show passwords"}

                    </button>

                    <Feedback
                        error={passwordError}
                        message={passwordMessage}
                    />

                    <button
                        type="submit"
                        disabled={savingPassword}
                        className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white hover:bg-violet-500 disabled:opacity-50"
                    >

                        {savingPassword ? (

                            <LoaderCircle
                                size={17}
                                className="animate-spin"
                            />

                        ) : (

                            <ShieldCheck size={17} />

                        )}

                        Update Password

                    </button>

                </form>

            </section>

            {/* Application information */}

            <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

                <h2 className="text-lg font-semibold text-white">
                    About MyMedia
                </h2>

                <div className="mt-4 space-y-3 text-sm">

                    <div className="flex justify-between">

                        <span className="text-zinc-400">
                            Application
                        </span>

                        <span className="text-white">
                            MyMedia
                        </span>

                    </div>

                    <div className="flex justify-between">

                        <span className="text-zinc-400">
                            Version
                        </span>

                        <span className="text-white">
                            1.0.0
                        </span>

                    </div>

                    <div className="flex justify-between">

                        <span className="text-zinc-400">
                            Theme
                        </span>

                        <span className="text-white">
                            Dark
                        </span>

                    </div>

                </div>

                <div className="mt-6 border-t border-zinc-800 pt-4">

                    <p className="text-xs leading-relaxed text-zinc-500">

                        This product uses the TMDB API but is not
                        endorsed or certified by TMDB.

                    </p>

                    <a
                        href="https://www.themoviedb.org/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 inline-block text-sm text-violet-400 hover:text-violet-300"
                    >
                        The Movie Database
                    </a>

                </div>

            </section>

        </div>

    );
}