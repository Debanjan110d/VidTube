"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import VideoCard from "@/components/VideoCard";
import { useAuth } from "@/context/AuthContext";
import { getVideos } from "@/lib/videos";
import { getChannelProfile } from "@/lib/users";
import { toggleSubscription } from "@/lib/subscriptions";

export default function ChannelClient({ username }) {
  const router = useRouter();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const isOwnChannel = useMemo(() => profile && user && profile.username === user.username, [profile, user]);
  const channelId = useMemo(() => {
    if (profile?._id) return profile._id;
    if (profile?.id) return profile.id;
    const firstVideo = videos[0];
    const owner = firstVideo?.owner || firstVideo?.ownerDetails;
    if (!owner) return null;
    if (typeof owner === "string") return owner;
    return owner._id || owner.id || null;
  }, [profile, videos]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const [profileData, allVideos] = await Promise.all([
          getChannelProfile(username),
          getVideos({ limit: 40 })
        ]);

        setProfile(profileData);
        const list = allVideos?.videos || allVideos?.docs || [];
        const filtered = list.filter((video) => {
          const owner = video.ownerDetails || video.owner || {};
          return owner?.username === username;
        });
        setVideos(filtered);
        setError("");
      } catch (err) {
        setError(err?.message || "Unable to load channel");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [username]);

  const handleSubscription = async () => {
    if (!profile) return;
    if (!user) {
      router.push(`/login?redirect=/channel/${username}`);
      return;
    }

    try {
      setSubscribing(true);
      if (!channelId) {
        throw new Error("Missing channel identifier");
      }
      await toggleSubscription(channelId);
      setProfile((prev) => (prev ? { ...prev, isSubscribed: !prev.isSubscribed } : prev));
    } catch (err) {
      setError(err?.message || "Unable to update subscription");
    } finally {
      setSubscribing(false);
    }
  };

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

  if (!profile) {
    return <p className="text-sm text-neutral-400">Channel not found.</p>;
  }

  return (
    <div className="space-y-8">
      <section className="rounded-3xl border border-neutral-900 bg-neutral-950/80 p-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <div className="relative h-24 w-24 overflow-hidden rounded-full border border-neutral-800">
            <Image
              src={profile.avatar || "/images/default-avatar.svg"}
              alt={profile.fullname || profile.username}
              fill
              className="object-cover"
            />
          </div>
          <div className="flex-1 space-y-2">
            <h1 className="text-2xl font-semibold text-neutral-50">{profile.fullname || profile.username}</h1>
            <p className="text-sm text-neutral-500">@{profile.username}</p>
            <p className="text-sm text-neutral-500">
              {profile.subscribersCount || 0} subscribers • {profile.channelSubscribersCount || 0} subscriptions
            </p>
          </div>
          {!isOwnChannel && (
            <button
              type="button"
              onClick={handleSubscription}
              disabled={subscribing || !channelId}
              className={`rounded-full px-6 py-2 text-sm font-semibold ${
                profile.isSubscribed ? "border border-neutral-800 text-neutral-100" : "bg-brand-500 text-white"
              } hover:border-brand-500 hover:text-brand-200 disabled:opacity-50`}
            >
              {subscribing ? "Updating..." : profile.isSubscribed ? "Subscribed" : "Subscribe"}
            </button>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-neutral-100">Uploads</h2>
        {videos.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {videos.map((video) => (
              <VideoCard key={video._id} video={video} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-500">No videos yet.</p>
        )}
      </section>
    </div>
  );
}
