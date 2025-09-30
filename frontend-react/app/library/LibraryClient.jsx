"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import VideoCard from "@/components/VideoCard";
import { getLikedVideos, getWatchHistory } from "@/lib/videos";

export default function LibraryClient() {
  const [history, setHistory] = useState([]);
  const [liked, setLiked] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        const [historyResult, likedResult] = await Promise.all([
          getWatchHistory(),
          getLikedVideos({ limit: 8 })
        ]);

        const historyList = Array.isArray(historyResult)
          ? historyResult
          : historyResult?.watchHistory || historyResult?.docs || [];
        const likedList = (likedResult?.docs || likedResult || []).map((item) => item?.videoDetails || item).filter(Boolean);

        setHistory(historyList.slice(0, 6));
        setLiked(likedList.slice(0, 6));
        setError("");
      } catch (err) {
        setError(err?.message || "Unable to load your library");
      } finally {
        setLoading(false);
      }
    };

    loadData();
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

  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-neutral-100">Continue watching</h2>
          <Link href="/history" className="text-sm text-brand-400 hover:underline">
            View all
          </Link>
        </div>
        {history.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {history.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-500">Watch videos to build your history.</p>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-neutral-100">Favorites</h2>
          <Link href="/liked" className="text-sm text-brand-400 hover:underline">
            See liked videos
          </Link>
        </div>
        {liked.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {liked.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-500">Like videos you enjoy to find them here quickly.</p>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-neutral-100">Quick links</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { label: "Liked videos", href: "/liked" },
            { label: "Watch history", href: "/history" },
            { label: "Manage subscriptions", href: "/subscriptions" }
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl border border-neutral-900 bg-neutral-950/70 p-4 text-sm text-neutral-200 hover:border-brand-500"
            >
              {item.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
