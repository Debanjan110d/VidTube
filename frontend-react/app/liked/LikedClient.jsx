"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import VideoCard from "@/components/VideoCard";
import { getLikedVideos } from "@/lib/videos";

export default function LikedClient() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadLiked = async () => {
      try {
        setLoading(true);
        const result = await getLikedVideos({ limit: 40 });
        const docs = result?.docs || result?.data || [];
        const mapped = docs.map((item) => item?.videoDetails || item?.video || item).filter(Boolean);
        setVideos(mapped);
        setError("");
      } catch (err) {
        setError(err?.message || "Unable to fetch liked videos");
      } finally {
        setLoading(false);
      }
    };

    loadLiked();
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
        <p className="text-sm text-neutral-400">No liked videos yet. Tap the thumbs up on videos you love.</p>
        <div className="mt-4">
          <Link href="/" className="rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-400">
            Discover videos
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-neutral-50">Liked videos</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {videos.map((video) => (
          <VideoCard key={video._id} video={video} />
        ))}
      </div>
    </div>
  );
}
