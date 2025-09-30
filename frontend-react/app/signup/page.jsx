import { Suspense } from "react";
import SignupClient from "./SignupClient";

export const dynamic = "force-dynamic";

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center px-4 py-10 text-sm text-neutral-400">
          Loading sign-up…
        </div>
      }
    >
      <SignupClient />
    </Suspense>
  );
}
