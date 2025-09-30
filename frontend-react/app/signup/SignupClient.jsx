"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { register as registerRequest } from "@/lib/auth";

export default function SignupClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const { user, login, loading } = useAuth();

  const [form, setForm] = useState({
    fullname: "",
    username: "",
    email: "",
    password: ""
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      router.replace(redirect);
    }
  }, [user, loading, router, redirect]);

  const updateField = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!avatarFile) {
      setError("Please upload a profile avatar.");
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("fullname", form.fullname.trim());
      formData.append("username", form.username.trim());
      formData.append("email", form.email.trim());
      formData.append("password", form.password);
      formData.append("avatar", avatarFile);
      if (coverFile) {
        formData.append("coverImage", coverFile);
      }

      await registerRequest(formData);
      await login({ username: form.username.trim(), password: form.password });
      router.replace(redirect);
    } catch (err) {
      setError(err?.message || "Could not create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-10">
      <div className="w-full max-w-2xl space-y-8 rounded-3xl border border-neutral-900 bg-neutral-950/80 p-8">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold text-neutral-50">Create your VidTube account</h1>
          <p className="text-sm text-neutral-500">Upload an avatar and customize your experience.</p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="fullname" className="block text-sm font-medium text-neutral-200">
              Full name
            </label>
            <input
              id="fullname"
              type="text"
              value={form.fullname}
              onChange={updateField("fullname")}
              placeholder="Jane Doe"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="username" className="block text-sm font-medium text-neutral-200">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={form.username}
              onChange={updateField("username")}
              placeholder="janedoe"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-neutral-200">
              Email address
            </label>
            <input
              id="email"
              type="email"
              value={form.email}
              onChange={updateField("email")}
              placeholder="jane@example.com"
              required
              autoComplete="email"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-neutral-200">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={form.password}
              onChange={updateField("password")}
              placeholder="••••••••"
              required
              autoComplete="new-password"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label htmlFor="avatar" className="block text-sm font-medium text-neutral-200">
              Profile avatar (required)
            </label>
            <input
              id="avatar"
              type="file"
              accept="image/*"
              onChange={(event) => setAvatarFile(event.target.files?.[0] || null)}
              className="file:mr-4 file:rounded-full file:border-0 file:bg-brand-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label htmlFor="cover" className="block text-sm font-medium text-neutral-200">
              Channel cover image (optional)
            </label>
            <input
              id="cover"
              type="file"
              accept="image/*"
              onChange={(event) => setCoverFile(event.target.files?.[0] || null)}
              className="file:mr-4 file:rounded-full file:border-0 file:bg-neutral-800 file:px-4 file:py-2 file:text-sm file:font-medium file:text-neutral-100"
            />
          </div>

          {error && <p className="md:col-span-2 text-sm text-brand-400">{error}</p>}

          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-400 disabled:opacity-50"
            >
              {submitting ? "Creating account..." : "Sign up"}
            </button>
          </div>
        </form>

        <p className="text-center text-sm text-neutral-400">
          Already have an account?{" "}
          <Link href={`/login?redirect=${encodeURIComponent(redirect)}`} className="text-brand-400 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
