import Link from "next/link";
import Image from "next/image";
import { formatDistanceToNowStrict } from "date-fns";
import { VIDEO_FALLBACK_THUMBNAIL, AVATAR_FALLBACK } from "@/lib/config";
import VideoMenu from "./VideoMenu";

function formatViews(views = 0) {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M views`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K views`;
  return `${views} views`;
}

export default function VideoCard({ video }) {
  const {
    _id,
    title,
    views,
    duration = 0,
    thumbnail,
    thumbnailUrl,
    owner,
    ownerDetails,
    createdAt
  } = video;

  const ownerInfo = owner || ownerDetails || video.channel || {};
  const thumbnailSrc = thumbnail?.url || thumbnailUrl || thumbnail || VIDEO_FALLBACK_THUMBNAIL;

  const durationMinutes = Math.floor(duration / 60);
  const durationSeconds = duration % 60;
  const durationLabel = `${durationMinutes}:${durationSeconds.toString().padStart(2, "0")}`;

  return (
    <article className="flex flex-col gap-3">
      <div className="group relative overflow-hidden rounded-2xl bg-neutral-900">
        <Link href={`/watch/${_id}`}>
          <div className="relative aspect-video">
            <Image
              src={thumbnailSrc}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
              className="rounded-2xl object-cover transition duration-200 group-hover:scale-105"
            />
          </div>
        </Link>

        <div className="absolute bottom-3 right-3 rounded-lg bg-neutral-950/80 px-2 py-1 text-xs font-semibold text-neutral-100">
          {durationLabel}
        </div>
      </div>

      <div className="flex items-start gap-3">
        <Link href={`/channel/${ownerInfo?._id || ownerInfo?.username}`}>
          <Image
            src={ownerInfo?.avatar?.url || ownerInfo?.avatar || AVATAR_FALLBACK}
            alt={ownerInfo?.fullname || ownerInfo?.username || "Channel avatar"}
            width={40}
            height={40}
            className="rounded-full"
          />
        </Link>

        <div className="flex-1 space-y-1">
          <Link href={`/watch/${_id}`} className="block font-semibold text-neutral-100 line-clamp-2">
            {title}
          </Link>

          <div className="text-sm text-neutral-400">
            <Link href={`/channel/${ownerInfo?._id || ownerInfo?.username}`} className="hover:text-neutral-200">
              {ownerInfo?.fullname || ownerInfo?.username || "Unknown Channel"}
            </Link>
          </div>

          <div className="text-sm text-neutral-500">
            {formatViews(views)} • {createdAt ? formatDistanceToNowStrict(new Date(createdAt), { addSuffix: true }) : "Recently"}
          </div>
        </div>

        <VideoMenu video={video} />
      </div>
    </article>
  );
}
