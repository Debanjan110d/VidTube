"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { toggleVideoLike } from "@/lib/videos";

const MENU_ITEMS = [
  { label: "Save to playlist", action: "save" },
  { label: "Add to watch later", action: "watch-later" },
  { label: "Share", action: "share" }
];

export default function VideoMenu({ video }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  const handleMenuAction = async (action) => {
    setOpen(false);

    if (!user) {
      router.push("/login");
      return;
    }

    switch (action) {
      case "save":
        // TODO: Implement playlist modal
        alert("Playlist feature coming soon!");
        break;
      case "watch-later":
        alert("Added to watch later (mock)");
        break;
      case "share":
        if (typeof window !== "undefined" && typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(`${window.location.origin}/watch/${video._id}`);
          alert("Link copied to clipboard!");
        } else {
          alert("Copy the URL from your address bar to share.");
        }
        break;
      default:
        break;
    }
  };

  const handleLike = async () => {
    if (!user) {
      router.push("/login");
      return;
    }

    try {
      setLoading(true);
      await toggleVideoLike(video._id);
      // We could revalidate SWR or refresh data here
    } catch (error) {
      console.error(error);
      alert(error.message || "Unable to like the video");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative ml-auto">
      <button
        type="button"
        className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100"
        onClick={() => setOpen((prev) => !prev)}
      >
        •••
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-48 rounded-xl border border-neutral-800 bg-neutral-950 shadow-lg">
          <button
            type="button"
            onClick={handleLike}
            disabled={loading}
            className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-neutral-200 hover:bg-neutral-900"
          >
            👍 {loading ? "Saving..." : "Like"}
          </button>

          <div className="border-t border-neutral-900" />

          {MENU_ITEMS.map((item) => (
            <button
              key={item.action}
              type="button"
              onClick={() => handleMenuAction(item.action)}
              className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-neutral-300 hover:bg-neutral-900"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
