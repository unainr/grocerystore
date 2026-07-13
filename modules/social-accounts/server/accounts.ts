import { db } from "@/drizzle/db";
import { posts, postTargets, socialAccounts } from "@/drizzle/schema";
import { zernio } from "@/lib/zernio";
import { clerkMiddleware, getAuth } from "@clerk/hono";
import { zValidator } from "@hono/zod-validator";
import { and, desc, eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import { createMiddleware } from "hono/factory";
import { z } from "zod";

import { PlatformSchema } from "./schema";

// ─── auth middleware ───────────────────────────────────────────────────────

const requireAuth = createMiddleware<{ Variables: { userId: string } }>(async (c, next) => {
  const auth = getAuth(c);
  if (!auth?.userId) return c.json({ message: "Unauthorized" }, 401);
  c.set("userId", auth.userId);
  await next();
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
const OAUTH_CALLBACK_URL = `${APP_URL}/api/oauth/zernio/callback`;

const app = new Hono()
  .use(
    "*",
    clerkMiddleware({
      publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
      secretKey: process.env.CLERK_SECRET_KEY,
    })
  )

  // ─── GET /profile — returns the default Zernio profile, creating one if needed ──
  .get("/profile", requireAuth, async (c) => {
    const { data } = await zernio.profiles.listProfiles();
    const profiles = data?.profiles ?? [];

    let profile = profiles.find((p: any) => p.isDefault) ?? profiles[0];

    if (!profile) {
      const { data: created } = await zernio.profiles.createProfile({ body: { name: "Default" } });
      profile = created?.profile;
    }

    if (!profile?._id) {
      return c.json({ error: "Could not resolve a Zernio profile" }, 502);
    }

    return c.json({ profileId: profile._id, name: profile.name });
  })

  // ─── GET /connect/:platform — get OAuth connect URL ────────────────────────
  .get(
    "/connect/:platform",
    requireAuth,
    zValidator("param", z.object({ platform: PlatformSchema })),
    zValidator("query", z.object({ profileId: z.string().min(1) })),
    async (c) => {
      const { platform } = c.req.valid("param");
      const { profileId } = c.req.valid("query");

      const resp = await zernio.connect.getConnectUrl({
        path: { platform: platform as any },
        query: { profileId, redirect_url: OAUTH_CALLBACK_URL },
      });

      const authUrl = resp?.data?.authUrl;
      if (!authUrl) {
        return c.json({ error: "Failed to get OAuth URL from Zernio", details: resp }, 502);
      }

      return c.json({ authUrl });
    }
  )

  // ─── POST /accounts/sync — pull connected accounts from Zernio into DB ─────
  .post(
    "/accounts/sync",
    requireAuth,
    zValidator("json", z.object({ zernioProfileId: z.string().min(1) })),
    async (c) => {
      const userId = c.get("userId");
      const { zernioProfileId } = c.req.valid("json");

      const resp = await zernio.accounts.listAccounts({ query: { profileId: zernioProfileId } });
      const accounts = (resp as any)?.data?.accounts ?? [];

      const rows = (accounts as any[])
        .map((acc) => ({
          userId,
          zernioProfileId,
          zernioAccountId: (acc._id ?? acc.id) as string,
          platform: acc.platform as string,
          username: acc.username ?? null,
          avatarUrl: acc.avatarUrl ?? null,
        }))
        .filter((r) => r.zernioAccountId && r.platform);

      if (rows.length === 0) {
        return c.json({ synced: 0, message: "No accounts returned from Zernio" });
      }

      await db
        .insert(socialAccounts)
        .values(rows)
        .onConflictDoUpdate({
          target: socialAccounts.zernioAccountId,
          set: { username: sql`excluded.username`, avatarUrl: sql`excluded.avatar_url`, isActive: true },
        });

      return c.json({ synced: rows.length });
    }
  )

  // ─── GET /accounts — list connected accounts for current user ──────────────
  .get("/accounts", requireAuth, async (c) => {
    const userId = c.get("userId");
    const accounts = await db
      .select()
      .from(socialAccounts)
      .where(and(eq(socialAccounts.userId, userId), eq(socialAccounts.isActive, true)));

    return c.json({ accounts });
  })

  // ─── DELETE /accounts/:id — disconnect (soft-delete) an account ────────────
  .delete(
    "/accounts/:id",
    requireAuth,
    zValidator("param", z.object({ id: z.string().min(1) })),
    async (c) => {
      const userId = c.get("userId");
      const { id } = c.req.valid("param");

      const [account] = await db
        .select()
        .from(socialAccounts)
        .where(and(eq(socialAccounts.id, id), eq(socialAccounts.userId, userId)));

      if (!account) return c.json({ error: "Account not found" }, 404);

      try {
        await zernio.accounts.deleteAccount({ path: { accountId: account.zernioAccountId } });
      } catch (err) {
        console.warn("Zernio deleteAccount failed:", err);
      }

      await db.update(socialAccounts).set({ isActive: false }).where(eq(socialAccounts.id, id));

      return c.json({ success: true });
    }
  )

  // ─── POST /posts — create a draft, scheduled, or immediate post ────────────
  .post(
    "/posts",
    requireAuth,
    zValidator(
      "json",
      z.object({
        content: z.string().optional(),
        mediaUrls: z.array(z.string().url()).optional(),
        scheduledFor: z.string().datetime().optional(),
        timezone: z.string().optional(),
        publishNow: z.boolean().optional(),
        accountIds: z.array(z.string()).min(1),
      })
    ),
    async (c) => {
      const userId = c.get("userId");
      const body = c.req.valid("json");

      const allAccounts = await db
        .select()
        .from(socialAccounts)
        .where(and(eq(socialAccounts.userId, userId), eq(socialAccounts.isActive, true)));

      const targets = allAccounts.filter((a) => body.accountIds.includes(a.id));
      if (targets.length === 0) {
        return c.json({ error: "No valid accounts found. Make sure the selected accounts are still connected." }, 400);
      }

      const mediaItems = body.mediaUrls?.map((url) => ({ type: "image" as const, url }));

      let zernioPost: any = null;
      try {
        const { data } = await zernio.posts.createPost({
          body: {
            content: body.content,
            ...(mediaItems?.length ? { mediaItems } : {}),
            ...(body.publishNow
              ? { publishNow: true }
              : body.scheduledFor
                ? { scheduledFor: body.scheduledFor, timezone: body.timezone ?? "Asia/Karachi" }
                : { isDraft: true }),
            platforms: targets.map((t) => ({ platform: t.platform as any, accountId: t.zernioAccountId })),
          },
        });
        zernioPost = data?.post;
      } catch (error: any) {
        const detail = error.fields ? `${error.message}: ${JSON.stringify(error.fields)}` : error.message;
        return c.json({ error: detail ?? "Failed to create post on Zernio" }, 400);
      }

      const status = body.publishNow ? "published" : body.scheduledFor ? "scheduled" : "draft";

      const [post] = await db
        .insert(posts)
        .values({
          userId,
          zernioPostId: zernioPost?._id ?? null,
          content: body.content ?? "",
          mediaUrls: body.mediaUrls ?? [],
          status,
          scheduledFor: body.scheduledFor ? new Date(body.scheduledFor) : null,
          timezone: body.timezone ?? "Asia/Karachi",
        })
        .returning();

      await db.insert(postTargets).values(
        targets.map((t) => ({ postId: post.id, socialAccountId: t.id, platform: t.platform }))
      );

      return c.json({ post });
    }
  )

  // ─── GET /posts — list posts for dashboard/calendar view ───────────────────
  .get("/posts", requireAuth, async (c) => {
    const userId = c.get("userId");
    const rows = await db.select().from(posts).where(eq(posts.userId, userId)).orderBy(desc(posts.createdAt));

    return c.json({ posts: rows });
  });

export default app;