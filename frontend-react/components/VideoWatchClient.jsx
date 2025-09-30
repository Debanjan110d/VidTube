"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { getVideoById } from "@/lib/videos";

const VideoPlayer = dynamic(() => import("@/components/VideoPlayer"), { ssr: false });
const VideoComments = dynamic(() => import("@/components/VideoComments"), { ssr: false });

export default function VideoWatchClient({ videoId, initialVideo = null }) {
  const [video, setVideo] = useState(initialVideo);
  const [loading, setLoading] = useState(!initialVideo);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!videoId) return;
    setLoading(true);
    setError(null);
    try {
      const v = await getVideoById(videoId);
      setVideo(v);
    } catch (err) {
      setError(err?.message || "Unable to load video");
    } finally {
      setLoading(false);
    }
  }, [videoId]);

  useEffect(() => {
    if (!initialVideo) {
      load();
    }
  }, [initialVideo, load]);

  // Skeleton placeholder while loading
  if (loading) {
    return (
      <div className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 aspect-video w-full animate-pulse rounded-3xl bg-neutral-900" />
        <div className="mb-4 h-6 w-2/3 animate-pulse rounded bg-neutral-900" />
        <div className="mb-2 h-4 w-1/3 animate-pulse rounded bg-neutral-900" />
        <div className="h-40 w-full animate-pulse rounded-2xl bg-neutral-900" />
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 px-4 py-24 text-center sm:px-6 lg:px-8">
        <h1 className="text-xl font-semibold text-neutral-100">Video unavailable</h1>
        <p className="max-w-md text-sm text-neutral-400">{error || "The video you are trying to watch could not be found or failed to load."}</p>
        <div className="flex gap-3">
          <button
            onClick={load}
            className="rounded-full bg-brand-500 px-5 py-2 text-sm font-medium text-white hover:bg-brand-400"
          >
            Retry
          </button>
          <a
            href="/"
            className="rounded-full border border-neutral-800 px-5 py-2 text-sm font-medium text-neutral-100 hover:border-brand-500 hover:text-brand-400"
          >
            Go Home
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:px-8">
      <div className="space-y-6">
        <VideoPlayer video={video} />
        <VideoComments videoId={video._id} />
      </div>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-neutral-900 bg-neutral-950/80 p-4">
          <h2 className="text-lg font-semibold">Up next</h2>
          <p className="text-sm text-neutral-400">Personalized recommendations coming soon.</p>
        </div>
      </aside>
    </div>
  );
}
