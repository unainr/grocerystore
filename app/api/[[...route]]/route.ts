import categories from "@/modules/categories/server/categories";
import products from "@/modules/products/server/products";
import accounts from "@/modules/social-accounts/server/accounts";
import { Hono } from "hono";
import { handle } from "hono/vercel";

const app = new Hono().basePath("/api");

const routes = app
	.route("/categories", categories)
	.route("/products", products)
	.route("/social",accounts)

export const GET = handle(app);
export const POST = handle(app);
export const PATCH = handle(app);
export const DELETE = handle(app);

export type AppType = typeof routes;
