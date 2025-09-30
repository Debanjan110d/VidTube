import AuthGuard from "@/components/AuthGuard";
import HistoryClient from "./HistoryClient";

export const metadata = {
  title: "Watch history • VidTube"
};

export default function HistoryPage() {
  return (
    <AuthGuard>
      <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <HistoryClient />
      </div>
    </AuthGuard>
  );
}
