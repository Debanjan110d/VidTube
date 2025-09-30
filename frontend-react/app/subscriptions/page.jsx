import AuthGuard from "@/components/AuthGuard";
import SubscriptionsClient from "./SubscriptionsClient";

export const metadata = {
  title: "Subscriptions • VidTube"
};

export default function SubscriptionsPage() {
  return (
    <AuthGuard>
      <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <SubscriptionsClient />
      </div>
    </AuthGuard>
  );
}
