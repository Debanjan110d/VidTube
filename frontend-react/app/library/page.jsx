import AuthGuard from "@/components/AuthGuard";
import LibraryClient from "./LibraryClient";

export const metadata = {
  title: "Library • VidTube"
};

export default function LibraryPage() {
  return (
    <AuthGuard>
      <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-semibold text-neutral-50">Your library</h1>
        <LibraryClient />
      </div>
    </AuthGuard>
  );
}
