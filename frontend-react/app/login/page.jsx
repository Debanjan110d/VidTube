import { Suspense } from "react";
import LoginClient from "./LoginClient";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center px-4 py-10 text-sm text-neutral-400">
          Loading sign-in…
        </div>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
