"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { updateAccount, updateAvatar, updateCoverImage, changePassword } from "@/lib/auth";

export default function ProfileClient() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ fullname: "", email: "" });
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [passwordState, setPasswordState] = useState({ current: "", next: "" });
  const [saving, setSaving] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ fullname: user.fullname || "", email: user.email || "" });
    }
  }, [user]);

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    if (!user) return;

    try {
      setSaving(true);
      setStatus("");
      setError("");
      await updateAccount({ fullname: form.fullname.trim(), email: form.email.trim() });
      await refreshUser();
      setStatus("Profile updated");
    } catch (err) {
      setError(err?.message || "Unable to update profile");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("avatar", file);
      await updateAvatar(formData);
      await refreshUser();
      setStatus("Avatar updated");
      setError("");
    } catch (err) {
      setError(err?.message || "Unable to update avatar");
    } finally {
      setSaving(false);
    }
  };

  const handleCoverChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setSaving(true);
      const formData = new FormData();
      formData.append("coverImage", file);
      await updateCoverImage(formData);
      await refreshUser();
      setStatus("Cover image updated");
      setError("");
    } catch (err) {
      setError(err?.message || "Unable to update cover image");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();
    if (!passwordState.current || !passwordState.next) {
      setError("Provide both current and new password");
      return;
    }

    try {
      setPasswordLoading(true);
      await changePassword({ oldPassword: passwordState.current, newPassword: passwordState.next });
      setPasswordState({ current: "", next: "" });
      setStatus("Password updated");
      setError("");
    } catch (err) {
      setError(err?.message || "Unable to change password");
    } finally {
      setPasswordLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-neutral-900 bg-neutral-950/80 p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <div className="relative h-24 w-24 overflow-hidden rounded-full border border-neutral-800">
            <Image
              src={user.avatar || "/images/default-avatar.svg"}
              alt={user.fullname || user.username}
              fill
              className="object-cover"
            />
          </div>
          <div className="flex-1 space-y-2">
            <h1 className="text-2xl font-semibold text-neutral-50">{user.fullname}</h1>
            <p className="text-sm text-neutral-500">@{user.username}</p>
            <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-400">
              <label className="cursor-pointer rounded-full border border-neutral-800 px-4 py-2 hover:border-brand-500">
                Update avatar
                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
              </label>
              <label className="cursor-pointer rounded-full border border-neutral-800 px-4 py-2 hover:border-brand-500">
                Update cover
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
              </label>
            </div>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-neutral-900 bg-neutral-950/80 p-6">
        <h2 className="text-lg font-semibold text-neutral-100">Account details</h2>
        <p className="text-sm text-neutral-500">Keep your information up to date.</p>

        <form onSubmit={handleProfileSubmit} className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="fullname" className="text-sm font-medium text-neutral-200">
              Full name
            </label>
            <input
              id="fullname"
              type="text"
              value={form.fullname}
              onChange={(event) => setForm((prev) => ({ ...prev, fullname: event.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium text-neutral-200">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              required
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-400 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-neutral-900 bg-neutral-950/80 p-6">
        <h2 className="text-lg font-semibold text-neutral-100">Security</h2>
        <p className="text-sm text-neutral-500">Update your password regularly to keep your account secure.</p>

        <form onSubmit={handlePasswordChange} className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="current-password" className="text-sm font-medium text-neutral-200">
              Current password
            </label>
            <input
              id="current-password"
              type="password"
              value={passwordState.current}
              onChange={(event) => setPasswordState((prev) => ({ ...prev, current: event.target.value }))}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="new-password" className="text-sm font-medium text-neutral-200">
              New password
            </label>
            <input
              id="new-password"
              type="password"
              value={passwordState.next}
              onChange={(event) => setPasswordState((prev) => ({ ...prev, next: event.target.value }))}
              required
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={passwordLoading}
              className="rounded-full border border-neutral-800 px-4 py-2 text-sm font-semibold text-neutral-100 hover:border-brand-500 disabled:opacity-50"
            >
              {passwordLoading ? "Updating..." : "Change password"}
            </button>
          </div>
        </form>
      </section>

      {(status || error) && (
        <p className={`text-sm ${error ? "text-brand-400" : "text-emerald-400"}`}>
          {error || status}
        </p>
      )}
    </div>
  );
}
