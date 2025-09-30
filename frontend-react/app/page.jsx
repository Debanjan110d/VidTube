import VideoGrid from "@/components/VideoGrid";
import { getTrendingVideos, getVideos } from "@/lib/videos";

async function fetchHomeData() {
  const [latest, trending] = await Promise.all([
    getVideos({ limit: 12 }),
    getTrendingVideos({ limit: 12 })
  ]);

  const latestVideos = latest?.videos || latest?.docs || [];
  const trendingVideos = trending?.videos || trending?.docs || [];

  return { latestVideos, trendingVideos };
}

export default async function HomePage() {
  const { latestVideos, trendingVideos } = await fetchHomeData();

  return (
    <div className="space-y-10 py-8">
      <VideoGrid
        title="Trending"
        videos={trendingVideos}
        emptyState="No trending videos at the moment."
      />

      <VideoGrid
        title="Latest uploads"
        videos={latestVideos}
        emptyState="No videos yet. Be the first to upload!"
      />
    </div>
  );
}
