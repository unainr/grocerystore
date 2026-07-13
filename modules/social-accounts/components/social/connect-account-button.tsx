// modules/social-accounts/components/social/connect-account-button.tsx
"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { PLATFORMS } from "@/lib/platforms";
import { useConnectAccount, useSyncAccounts } from "../../hooks/use-social";

export function ConnectAccountButtons({ profileId }: { profileId: string }) {
  const connect = useConnectAccount();
  const sync = useSyncAccounts();
  const hasSyncedOnMount = useRef(false);

  // Sync once per profileId — not on every re-render or strict-mode double-invoke
  useEffect(() => {
    if (!profileId || hasSyncedOnMount.current) return;
    hasSyncedOnMount.current = true;
    sync.mutate(profileId);
  }, [profileId, sync]);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {PLATFORMS.map((platform) => (
          <Button
            key={platform}
            variant="outline"
            disabled={connect.isPending}
            onClick={() => connect.mutate({ platform, profileId })}
          >
            Connect {platform.replace("_", " ")}
          </Button>
        ))}
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="w-fit"
        onClick={() => sync.mutate(profileId)}
        disabled={sync.isPending}
      >
        {sync.isPending ? "Syncing..." : "↻ Refresh connected accounts"}
      </Button>
    </div>
  );
}