// modules/social-accounts/components/home-view.tsx
"use client";

import { ConnectAccountButtons } from "@/modules/social-accounts/components/social/connect-account-button";
import { PostComposer } from "@/modules/social-accounts/components/social/post-composer";
import { useProfile } from "@/modules/social-accounts/hooks/use-social";


export default function HomeView() {
  const { data: profile, isLoading, isError } = useProfile();

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-8 p-6">
        <p className="text-sm text-muted-foreground">Loading your Zernio profile…</p>
      </div>
    );
  }

  if (isError || !profile?.profileId) {
    return (
      <div className="mx-auto max-w-2xl space-y-8 p-6">
        <p className="text-sm text-destructive">
          Could not load your Zernio profile. Check your{" "}
          <code className="rounded bg-muted px-1">ZERNIO_API_KEY</code> in{" "}
          <code className="rounded bg-muted px-1">.env</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto my-20 max-w-2xl space-y-8 p-6">
      <h1 className="text-xl font-semibold">Social accounts</h1>

      <div className="space-y-2">
        <p className="text-xs text-muted-foreground">
          Zernio profile: <code className="rounded bg-muted px-1">{profile.profileId}</code>
        </p>
        <ConnectAccountButtons profileId={profile.profileId} />
      </div>

      <PostComposer />
    </div>
  );
}