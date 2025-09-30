"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import VideoCard from "@/components/VideoCard";
import { getWatchHistory } from "@/lib/videos";

export default function HistoryClient() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        const result = await getWatchHistory();
        const list = Array.isArray(result) ? result : result?.watchHistory || result?.docs || [];
        setVideos(list);
        setError("");
      } catch (err) {
        setError(err?.message || "Unable to fetch your history");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-neutral-800 border-t-brand-500" />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-brand-400">{error}</p>;
  }

  if (!videos.length) {
    return (
      <div className="rounded-3xl border border-neutral-900 bg-neutral-950/80 p-8 text-center">
        <p className="text-sm text-neutral-400">No watch history yet. Start watching to build your timeline.</p>
        <div className="mt-4">
          <Link href="/" className="rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-400">
            Browse videos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-neutral-50">Watch history</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {videos.map((video) => (
          <VideoCard key={video._id} video={video} />
        ))}
      </div>
    </div>
  );
}
