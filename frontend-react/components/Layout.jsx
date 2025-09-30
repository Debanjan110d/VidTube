"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { useAuth } from "@/context/AuthContext";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: "🏠" },
  { href: "/trending", label: "Trending", icon: "🔥" },
  { href: "/subscriptions", label: "Subscriptions", icon: "🔔" },
  { href: "/library", label: "Library", icon: "📚" },
  { href: "/history", label: "History", icon: "🕒" },
  { href: "/liked", label: "Liked", icon: "👍" }
];

export default function Layout({ children }) {
  const pathname = usePathname();
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <header className="sticky top-0 z-50 border-b border-neutral-900 bg-neutral-950/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-lg font-semibold">
            <span className="text-2xl">▶️</span>
            <Link href="/" className="text-xl font-bold">VidTube</Link>
          </div>

          <div className="hidden flex-1 md:block">
            <form className="flex max-w-xl items-center overflow-hidden rounded-full bg-neutral-900 focus-within:ring-2 focus-within:ring-brand-500">
              <input
                type="search"
                placeholder="Search"
                className="flex-1 bg-transparent px-4 py-2 text-sm outline-none"
                name="q"
              />
              <button type="submit" className="px-4 py-2 text-neutral-400 hover:text-neutral-100">
                🔍
              </button>
            </form>
          </div>

          <div className="ml-auto flex items-center gap-3">
            <Link href="/upload" className="hidden rounded-full border border-neutral-800 px-4 py-2 text-sm font-medium hover:border-brand-500 hover:text-brand-400 md:block">
              ⬆️ Upload
            </Link>

            {user ? (
              <Link href="/profile" className="flex items-center gap-3 rounded-full border border-neutral-800 bg-neutral-900 px-3 py-2 text-sm">
                <Image
                  src={user.avatar || "/images/default-avatar.svg"}
                  alt={user.fullname || user.username}
                  width={32}
                  height={32}
                  className="rounded-full"
                />
                <span className="hidden md:block">{user.fullname || user.username}</span>
              </Link>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login" className="rounded-full border border-neutral-800 px-4 py-2 text-sm font-medium hover:border-brand-500 hover:text-brand-400">
                  Sign in
                </Link>
                <Link href="/signup" className="rounded-full bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-400">
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 md:grid-cols-[240px_1fr]">
        <aside className="hidden border-r border-neutral-900 md:block">
          <nav className="sticky top-16 flex flex-col gap-1 px-4 py-6 text-sm">
            {NAV_LINKS.map(({ href, label, icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={clsx(
                    "flex items-center gap-3 rounded-lg px-3 py-2 transition",
                    active ? "bg-neutral-900 text-brand-400" : "hover:bg-neutral-900"
                  )}
                >
                  <span>{icon}</span>
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-h-[calc(100vh-4rem)] pb-10">
          {children}
        </main>
      </div>
    </div>
  );
}
