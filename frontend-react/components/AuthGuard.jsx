"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function AuthGuard({ children, requireAuth = true }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (requireAuth && !user) {
        router.replace("/login?redirect=/upload");
      }
      if (!requireAuth && user) {
        router.replace("/");
      }
    }
  }, [user, loading, router, requireAuth]);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-2 border-transparent border-t-brand-500" />
      </div>
    );
  }

  if (requireAuth && !user) return null;

  return children;
}
