import { getVideoById } from "@/lib/videos";
import VideoWatchClient from "@/components/VideoWatchClient";

export default async function WatchPage({ params }) {
  const videoId = params.id;
  let initialVideo = null;
  try {
    initialVideo = await getVideoById(videoId);
  } catch (e) {
    // swallow error; client component will handle retry/UI
  }
  return <VideoWatchClient videoId={videoId} initialVideo={initialVideo} />;
}
