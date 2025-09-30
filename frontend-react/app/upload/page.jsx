import AuthGuard from "@/components/AuthGuard";
import UploadClient from "./UploadClient";

export const metadata = {
  title: "Upload • VidTube"
};

export default function UploadPage() {
  return (
    <AuthGuard>
      <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <UploadClient />
      </div>
    </AuthGuard>
  );
}
