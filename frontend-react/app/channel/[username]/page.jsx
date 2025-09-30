import AuthGuard from "@/components/AuthGuard";
import ChannelClient from "./ChannelClient";

export const metadata = {
  title: "Channel • VidTube"
};

export default function ChannelPage({ params }) {
  return (
    <AuthGuard>
      <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <ChannelClient username={params.username} />
      </div>
    </AuthGuard>
  );
}
