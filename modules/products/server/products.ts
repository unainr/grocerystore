import { db } from "@/drizzle/db";
import { categories, products } from "@/drizzle/schema";
import { generateSlug } from "@/lib/utils";
import { clerkMiddleware, getAuth } from "@clerk/hono";
import { zValidator } from "@hono/zod-validator";
import { and, eq } from "drizzle-orm";
import { Hono } from "hono";
import { createMiddleware } from "hono/factory";
import { ProductSchema } from "./schema";
import { z } from "zod";

const UpdateProductSchema = ProductSchema.partial();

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
	const role = (auth?.sessionClaims?.metadata as { role?: string } | undefined)
		?.role;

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
		const data = await db.select().from(products);
		if (!data) return c.json({ message: "Product not found" }, 404);
		return c.json(data);
	})
	// post api
	.post("/", requireAdmin, zValidator("json", ProductSchema), async (c) => {
		const {
			name,
			description,
			price,
			unit,
			stock,
			imageUrl,
			categoryId,
			isActive,
		} = await c.req.valid("json");
		const slug = generateSlug(name);
		const [data] = await db
			.insert(products)
			.values({
				name,
				slug,
				description,
				price,
				unit,
				stock,
				imageUrl,
				categoryId,
				isActive,
			})
			.returning();
		return c.json(data, 201);
	})
	.get(
		"/:id",
		requireAdmin,
		zValidator("param", z.object({ id: z.string() })),
		async (c) => {
			const { id } = c.req.valid("param");
			const [data] = await db
				.select()
				.from(products)
				.where(eq(products.id, id));
			if (!data) return c.json({ message: "Product not found" }, 404);
			return c.json(data);
		},
	)
	.patch(
		"/:id",
		requireAdmin,
		zValidator("param", z.object({ id: z.string() })),
		zValidator("json", UpdateProductSchema),
		async (c) => {
			const { id } = c.req.valid("param");
			const {
				name,
				description,
				price,
				unit,
				stock,
				imageUrl,
				categoryId,
				isActive,
			} = await c.req.valid("json");

			const updateProducts = await db
				.update(products)
				.set({
					name,
					description,
					price,
					unit,
					stock,
					imageUrl,
					categoryId,
					isActive,
				})
				.where(eq(products.id, id))
				.returning();
			if (!updateProducts) return c.json({ message: "Product not found" }, 404);
			return c.json(updateProducts);
		},
	)
	.delete(
		"/:id",
		requireAdmin,
		zValidator("param", z.object({ id: z.string() })),
		async (c) => {
			const { id } = c.req.valid("param");
			const [data] = await db
				.delete(products)
				.where(eq(products.id, id))
				.returning();
			if (!data) return c.json({ message: "Product not found" }, 404);
			return c.json(data.id);
		},
	);

export default app;
