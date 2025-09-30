import AuthGuard from "@/components/AuthGuard";
import LikedClient from "./LikedClient";

export const metadata = {
  title: "Liked videos • VidTube"
};

export default function LikedPage() {
  return (
    <AuthGuard>
      <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <LikedClient />
      </div>
    </AuthGuard>
  );
}
