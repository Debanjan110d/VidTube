"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import { useAuth } from "@/context/AuthContext";
import { getSubscribedChannels } from "@/lib/subscriptions";

export default function SubscriptionsClient() {
  const { user } = useAuth();
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user?._id) return;

    const load = async () => {
      try {
        setLoading(true);
        const result = await getSubscribedChannels(user._id, { limit: 50 });
        const docs = result?.docs || result?.subscriptions || [];
        const mapped = docs.map((item) => item?.subscribedChannel || item?.channel || item).filter(Boolean);
        setChannels(mapped);
        setError("");
      } catch (err) {
        setError(err?.message || "Unable to fetch subscriptions");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user]);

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

  if (!channels.length) {
    return (
      <div className="rounded-3xl border border-neutral-900 bg-neutral-950/80 p-8 text-center">
        <p className="text-sm text-neutral-400">You&apos;re not subscribed to any channels yet.</p>
        <div className="mt-4">
          <Link href="/" className="rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-400">
            Explore creators
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-neutral-50">Subscriptions</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {channels.map((channel) => (
          <Link
            key={channel._id || channel.username}
            href={`/channel/${channel.username || channel._id}`}
            className="flex items-center gap-4 rounded-2xl border border-neutral-900 bg-neutral-950/70 p-4 hover:border-brand-500"
          >
            <Avatar src={channel?.avatar?.url || channel?.avatar} alt={channel?.username} size={48} />
            <div>
              <p className="font-medium text-neutral-100">{channel?.fullname || channel?.username}</p>
              {channel?.username && <p className="text-sm text-neutral-500">@{channel.username}</p>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
