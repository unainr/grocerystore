// hooks/use-social.ts
import { client } from "@/lib/hono";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Auto-fetches the default Zernio profile (creates one if none exist)
export function useProfile() {
  return useQuery({
    queryKey: ["zernio-profile"],
    queryFn: async () => {
      const res = await client.api.social.profile.$get();
      if (!res.ok) throw new Error("Failed to load Zernio profile");
      return res.json() as Promise<{ profileId: string; name?: string }>;
    },
    staleTime: 1000 * 60 * 10, // cache for 10 min
  });
}

export function useAccounts() {
  return useQuery({
    queryKey: ["social-accounts"],
    queryFn: async () => {
      const res = await client.api.social.accounts.$get();
      if (!res.ok) throw new Error("Failed to load accounts");
      return res.json();
    },
  });
}

export function useDisconnectAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await client.api.social.accounts[":id"].$delete({
        param: { id },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((body as any)?.error ?? "Failed to disconnect account");
      }
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["social-accounts"] }),
  });
}

export function useConnectAccount() {
  return useMutation({
    mutationFn: async ({ platform, profileId }: { platform: string; profileId: string }) => {
      const res = await client.api.social.connect[":platform"].$get({
        param: { platform },
        query: { profileId },
      });
      return res.json();
    },
    onSuccess: (data) => {
      if (data?.authUrl) {
        window.location.href = data.authUrl; // redirect to OAuth
      } else {
        console.error("Zernio did not return an authUrl. Check your API key and profileId.");
      }
    },
  });
}

export function useSyncAccounts() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (zernioProfileId: string) => {
      const res = await client.api.social.accounts.sync.$post({
        json: { zernioProfileId },
      });
      if (!res.ok) throw new Error("Failed to sync accounts");
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["social-accounts"] }),
  });
}

export function useCreatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      content: string;
      mediaUrls?: string[];
      scheduledFor?: string;
      timezone?: string;
      publishNow?: boolean;
      accountIds: string[];
    }) => {
      const res = await client.api.social.posts.$post({ json: body });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        let errMsg = (errBody as any)?.error ?? `Failed to create post (${res.status})`;
        
        // Handle Hono/Zod validation errors which return an object
        if (typeof errMsg === 'object') {
          if (errMsg.issues && Array.isArray(errMsg.issues)) {
            errMsg = errMsg.issues.map((i: any) => `${i.path.join('.')}: ${i.message}`).join(', ');
          } else {
            errMsg = JSON.stringify(errMsg);
          }
        }

        throw new Error(errMsg);
      }
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });
}