import { z } from "zod";
export const CategoriesSchema = z.object({
    name:z.string().min(1).max(100),
})