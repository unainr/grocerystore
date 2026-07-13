// modules/social-accounts/components/social/post-composer.tsx
"use client";

import { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PLATFORM_ICONS } from "@/lib/platforms";
import { useAccounts, useCreatePost, useDisconnectAccount } from "../../hooks/use-social";

const VIDEO_EXTENSIONS = [".mp4", ".mov", ".webm", ".avi"];

function inferMediaType(url: string): "image" | "video" {
  const lower = url.toLowerCase();
  return VIDEO_EXTENSIONS.some((ext) => lower.endsWith(ext)) ? "video" : "image";
}

export function PostComposer() {
  const { data, isLoading: accountsLoading } = useAccounts();
  const createPost = useCreatePost();
  const disconnect = useDisconnectAccount();

  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [scheduledFor, setScheduledFor] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const accounts = data?.accounts ?? [];

  useEffect(() => {
    if (accounts.length > 0 && selected.length === 0) {
      setSelected(accounts.map((a: any) => a.id));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts.length]);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = (mode: "draft" | "schedule" | "now") => {
    setSuccessMsg("");
    createPost.mutate(
      {
        content: content.trim(),
        // @ts-ignore
        media: mediaUrl.trim()
          ? [{ url: mediaUrl.trim(), type: inferMediaType(mediaUrl.trim()) }]
          : undefined,
        accountIds: selected,
        ...(mode === "now" ? { publishNow: true } : {}),
        ...(mode === "schedule" && scheduledFor
          ? { scheduledFor: new Date(scheduledFor).toISOString(), timezone: "Asia/Karachi" }
          : {}),
      },
      {
        onSuccess: () => {
          setContent("");
          setMediaUrl("");
          setSelected([]);
          setScheduledFor("");
          setSuccessMsg(
            mode === "now" ? "Post published successfully." : mode === "schedule" ? "Post scheduled." : "Draft saved."
          );
        },
      }
    );
  };

  const handleDisconnect = (id: string, platform: string) => {
    if (!window.confirm(`Disconnect ${platform} account?`)) return;
    disconnect.mutate(id);
  };

  const noAccounts = !accountsLoading && accounts.length === 0;
  const noneSelected = selected.length === 0;
  const noContent = !content.trim() && !mediaUrl.trim();

  return (
    <div className="space-y-4 rounded-xl border p-4">
      <h2 className="text-base font-semibold">Create a post</h2>

      {accountsLoading ? (
        <p className="text-xs text-muted-foreground">Loading accounts…</p>
      ) : noAccounts ? (
        <p className="text-xs text-muted-foreground">No connected accounts yet. Connect one above first.</p>
      ) : (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Select accounts to post to:</p>
          <div className="flex flex-wrap gap-2">
            {accounts.map((acc: any) => (
              <div key={acc.id} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => toggle(acc.id)}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1 text-sm transition-colors ${
                    selected.includes(acc.id) ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
                  }`}
                >
                  <span>{PLATFORM_ICONS[acc.platform as keyof typeof PLATFORM_ICONS] ?? "🌐"}</span>
                  <span>{acc.platform}</span>
                  {acc.username && <span className="opacity-70">· @{acc.username}</span>}
                </button>
                <button
                  type="button"
                  title={`Disconnect ${acc.platform}`}
                  disabled={disconnect.isPending}
                  onClick={() => handleDisconnect(acc.id, acc.platform)}
                  className="flex h-5 w-5 items-center justify-center rounded-full text-xs text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <Textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="What's happening?"
        rows={4}
        disabled={createPost.isPending}
      />
      <p className="text-right text-xs text-muted-foreground">{content.length} chars</p>

      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">
          Image or video URL (required for Instagram, TikTok, YouTube)
        </label>
        <Input
          type="url"
          placeholder="https://example.com/media.jpg"
          value={mediaUrl}
          onChange={(e) => setMediaUrl(e.target.value)}
          disabled={createPost.isPending}
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs text-muted-foreground">Schedule for (optional)</label>
        <Input
          type="datetime-local"
          value={scheduledFor}
          onChange={(e) => setScheduledFor(e.target.value)}
          disabled={createPost.isPending}
        />
      </div>

      {noneSelected && !noAccounts && <p className="text-xs text-amber-500">Select at least one account above.</p>}
      {noContent && <p className="text-xs text-amber-500">Write some text or attach media before posting.</p>}
      {createPost.isError && (
        <p className="text-xs text-destructive">
          {(createPost.error as Error)?.message ?? "Failed to create post. Try again."}
        </p>
      )}
      {successMsg && <p className="text-xs font-medium text-green-600">{successMsg}</p>}
      {disconnect.isError && (
        <p className="text-xs text-destructive">
          {(disconnect.error as Error)?.message ?? "Failed to disconnect account."}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => submit("draft")} disabled={createPost.isPending}>
          {createPost.isPending ? "Saving…" : "Save draft"}
        </Button>
        <Button variant="outline" onClick={() => submit("schedule")} disabled={createPost.isPending}>
          Schedule
        </Button>
        <Button onClick={() => submit("now")} disabled={createPost.isPending}>
          {createPost.isPending ? "Posting…" : "Post now"}
        </Button>
      </div>
    </div>
  );
}