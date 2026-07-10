import { db } from "@/drizzle/db";
import { categories } from "@/drizzle/schema";
import { generateSlug } from "@/lib/utils";
import { clerkMiddleware, getAuth } from "@clerk/hono";
import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { createMiddleware } from "hono/factory";
import { z } from "zod";
import { CategoriesSchema } from "./schema";


// ─── auth middleware ──────────────────────────────────────────────────────────

const requireAuth = createMiddleware<{
	Variables: { userId: string };
}>(async (c, next) => {
	const auth = getAuth(c);
	if (!auth?.userId) return c.json({ message: "Unauthorized" }, 401);
	c.set("userId", auth.userId);
	await next();
});
// ─── admin middleware ────────────────────────────────────────────────────
const requireAdmin = createMiddleware<{
	Variables: { userId: string };
}>(async (c, next) => {
	const auth = getAuth(c);
	const role = (auth?.sessionClaims?.metadata as { role?: string } | undefined)?.role;

	if (role !== "admin") {
		return c.json({ message: "Forbidden" }, 403);
	}
	await next();
});
const app = new Hono()
	.use(
		"*",
		clerkMiddleware({
			publishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
			secretKey: process.env.CLERK_SECRET_KEY,
		}),
	)
	// Get api
	.get("/", requireAdmin, async (c) => {
        const data = await db.select().from(categories);
        return c.json(data);
   
    })
	// post api
	.post("/", requireAdmin, zValidator("json", CategoriesSchema), async (c) => {
		const { name } =
			await c.req.valid("json");
		const slug = generateSlug(name);
		const [data] = await db
			.insert(categories)
			.values({
				
				name,
				slug,
				
			})
			.returning();
		return c.json(data, 201);
	});

export default app;