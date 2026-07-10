import { z } from "zod";
export const ProductSchema = z.object({
	name: z.string().min(1).max(200),
	description: z.string().optional(),
	price: z.string().min(1),
	unit: z.string().min(1).default("pcs"),
	stock: z.number().int().min(0).default(0),
	imageUrl: z.string().optional(),
	categoryId: z.string().uuid().optional(),
	isActive: z.boolean().default(true),
});
