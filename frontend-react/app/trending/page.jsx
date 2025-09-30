import VideoGrid from "@/components/VideoGrid";
import { getTrendingVideos } from "@/lib/videos";

export const metadata = {
  title: "Trending videos • VidTube"
};

export default async function TrendingPage() {
  const data = await getTrendingVideos({ limit: 24 });
  const videos = data?.videos || data?.docs || [];

  return (
    <div className="space-y-6 py-8">
      <div className="px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold text-neutral-50">Trending now</h1>
        <p className="text-sm text-neutral-500">The hottest picks across the platform today.</p>
      </div>

      <VideoGrid
        videos={videos}
        emptyState="No trending videos are available yet. Check back soon!"
      />
    </div>
  );
}
