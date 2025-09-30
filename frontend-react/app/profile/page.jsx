import AuthGuard from "@/components/AuthGuard";
import ProfileClient from "./ProfileClient";

export const metadata = {
  title: "Profile • VidTube"
};

export default function ProfilePage() {
  return (
    <AuthGuard>
      <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <ProfileClient />
      </div>
    </AuthGuard>
  );
}
