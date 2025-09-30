"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNowStrict } from "date-fns";
import Avatar from "@/components/Avatar";
import { toggleVideoLike } from "@/lib/videos";
import { toggleSubscription } from "@/lib/subscriptions";
import { useAuth } from "@/context/AuthContext";

export default function VideoPlayer({ video }) {
  const router = useRouter();
  const { user } = useAuth();
  const [isLiking, setIsLiking] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [feedback, setFeedback] = useState("");

  const ownerInfo = useMemo(() => video?.ownerDetails || video?.owner || {}, [video]);
  const channelId = useMemo(() => {
    if (!video?.owner) return ownerInfo?._id;
    if (typeof video.owner === "string") return video.owner;
    return video.owner?._id;
  }, [video, ownerInfo]);

  const handleLike = async () => {
    if (!user) {
      router.push(`/login?redirect=/watch/${video?._id}`);
      return;
    }

    setIsLiking(true);
    try {
      const result = await toggleVideoLike(video._id);
      setFeedback(result ? "Reaction saved" : "Thanks for reacting");
    } catch (error) {
      setFeedback(error?.message || "Could not update like");
    } finally {
      setIsLiking(false);
    }
  };

  const handleSubscribe = async () => {
    if (!channelId) return;
    if (!user) {
      router.push(`/login?redirect=/watch/${video?._id}`);
      return;
    }

    setIsSubscribing(true);
    try {
      await toggleSubscription(channelId);
      setFeedback("Subscription updated");
    } catch (error) {
      setFeedback(error?.message || "Could not update subscription");
    } finally {
      setIsSubscribing(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";

    if (navigator.share && shareUrl) {
      try {
        await navigator.share({ title: video?.title || "Watch this video", url: shareUrl });
        setFeedback("Shared successfully");
        return;
      } catch (error) {
        // fall back to clipboard
      }
    }

    if (shareUrl && navigator?.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setFeedback("Link copied to clipboard");
        return;
      } catch (error) {
        // fall through to fallback
      }
    }

    setFeedback("Unable to share automatically. Copy the URL from the address bar.");
  };

  const publishedLabel = video?.createdAt
    ? formatDistanceToNowStrict(new Date(video.createdAt), { addSuffix: true })
    : "Recently";

  const viewsLabel = video?.views != null ? `${video.views.toLocaleString()} views` : "0 views";

  return (
    <article className="space-y-4">
      <div className="overflow-hidden rounded-3xl border border-neutral-900 bg-black">
        {video?.videoFile?.url ? (
          <video
            src={video.videoFile.url}
            poster={video.thumbnail?.url || video.thumbnail}
            controls
            className="aspect-video w-full"
          />
        ) : (
          <div className="flex aspect-video items-center justify-center text-neutral-500">
            Video unavailable
          </div>
        )}
      </div>

      <div className="space-y-3">
        <h1 className="text-2xl font-semibold text-neutral-50">{video?.title}</h1>
        <div className="flex flex-wrap items-center gap-3 text-sm text-neutral-400">
          <span>{viewsLabel}</span>
          <span>•</span>
          <span>{publishedLabel}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-neutral-900 bg-neutral-950/80 p-4">
        <div className="flex flex-1 items-center gap-3">
          <Avatar src={ownerInfo?.avatar?.url || ownerInfo?.avatar} alt={ownerInfo?.username} size={48} />
          <div>
            <p className="font-medium text-neutral-100">{ownerInfo?.fullname || ownerInfo?.username || "Channel"}</p>
            {ownerInfo?.username && (
              <p className="text-sm text-neutral-500">@{ownerInfo.username}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLike}
            disabled={isLiking}
            className="rounded-full border border-neutral-800 px-4 py-2 text-sm font-medium text-neutral-100 hover:border-brand-500 hover:text-brand-400 disabled:opacity-50"
          >
            {isLiking ? "Saving..." : "👍 Like"}
          </button>

          <button
            type="button"
            onClick={handleSubscribe}
            disabled={isSubscribing || !channelId}
            className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-400 disabled:opacity-50"
          >
            {isSubscribing ? "Updating..." : "Subscribe"}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="rounded-full border border-neutral-800 px-4 py-2 text-sm text-neutral-200 hover:border-brand-500 hover:text-brand-400"
          >
            Share
          </button>
        </div>
      </div>

      {video?.description && (
        <div className="rounded-2xl border border-neutral-900 bg-neutral-950/70 p-4 text-sm leading-relaxed text-neutral-200">
          {video.description}
        </div>
      )}

      {feedback && (
        <p className="text-sm text-brand-400" role="status">
          {feedback}
        </p>
      )}
    </article>
  );
}
