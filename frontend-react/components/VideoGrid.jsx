import VideoCard from "./VideoCard";

export default function VideoGrid({ title, videos = [], emptyState }) {
  return (
    <section className="space-y-4 px-4 sm:px-6 lg:px-8">
      {title && <h2 className="text-lg font-semibold text-neutral-100">{title}</h2>}

      {videos.length === 0 ? (
        <div className="flex h-48 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/50 text-center text-sm text-neutral-400">
          {emptyState || "No videos found."}
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {videos.map((video) => (
            <VideoCard key={video._id} video={video} />
          ))}
        </div>
      )}
    </section>
  );
}
