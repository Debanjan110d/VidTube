"use client";

import { useState } from "react";
import { publishVideo } from "@/lib/videos";

export default function UploadClient() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!videoFile || !thumbnailFile) {
      setError("Video file and thumbnail are required.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("description", description.trim());
      formData.append("videoFile", videoFile);
      formData.append("thumbnail", thumbnailFile);

      await publishVideo(formData);
      setSuccess("Video uploaded! It will appear once published.");
      setTitle("");
      setDescription("");
      setVideoFile(null);
      setThumbnailFile(null);
      if (event.target instanceof HTMLFormElement) {
        event.target.reset();
      }
    } catch (err) {
      setError(err?.message || "Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-neutral-50">Upload a new video</h1>
        <p className="text-sm text-neutral-500">Share something awesome with the VidTube community.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium text-neutral-200">
              Title
            </label>
            <input
              id="title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Give your video a title"
              required
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <label htmlFor="description" className="text-sm font-medium text-neutral-200">
              Description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Tell viewers about your video"
              rows={5}
              required
              className="w-full resize-none bg-neutral-900/60"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="video" className="text-sm font-medium text-neutral-200">
              Video file
            </label>
            <input
              id="video"
              type="file"
              accept="video/*"
              onChange={(event) => setVideoFile(event.target.files?.[0] || null)}
              className="file:mr-4 file:rounded-full file:border-0 file:bg-brand-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="thumbnail" className="text-sm font-medium text-neutral-200">
              Thumbnail image
            </label>
            <input
              id="thumbnail"
              type="file"
              accept="image/*"
              onChange={(event) => setThumbnailFile(event.target.files?.[0] || null)}
              className="file:mr-4 file:rounded-full file:border-0 file:bg-neutral-800 file:px-4 file:py-2 file:text-sm file:font-medium file:text-neutral-100"
              required
            />
          </div>
        </div>

        {error && <p className="text-sm text-brand-400">{error}</p>}
        {success && <p className="text-sm text-emerald-400">{success}</p>}

        <button
          type="submit"
          disabled={loading}
          className="rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-400 disabled:opacity-50"
        >
          {loading ? "Uploading..." : "Upload video"}
        </button>
      </form>
    </div>
  );
}
