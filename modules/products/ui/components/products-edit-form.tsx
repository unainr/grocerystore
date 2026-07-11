"use client";

import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import { ProductFormSchema, ProductSchema } from "../../server/schema";
import { useUpdateProducts } from "../../hooks/use-update-products";
import { useCategory } from "@/modules/categories/hooks/use-category";
import { useState } from "react";
import { ImageUpload } from "@/lib/image-upload";
import Image from "next/image";
type ProductEditFormProps = {
	product: {
		id: string;
		name: string;
		description: string | null;
		price: string;
		unit: string;
		stock: number;
		imageUrl: string | null;
		categoryId: string | null;
		isActive: boolean;
	};
     onSuccess?: () => void
};

export function ProductEditForm({ product, onSuccess }: ProductEditFormProps) {
	const { mutate, isPending } = useUpdateProducts(product.id);
	const { data: categories } = useCategory();
	const [imageUploading, setImageUploading] = useState(false);

	// inside ProductEditForm component, above the return statement

	const handleImageUpload = async (
		e: React.ChangeEvent<HTMLInputElement>,
		field: { handleChange: (value: string) => void },
	) => {
		const file = e.target.files?.[0];
		if (!file) return;

		setImageUploading(true);
		try {
			const url = await ImageUpload(file);
			if (url) {
				field.handleChange(url);
				toast.success("Image uploaded");
			} else {
				toast.error("Failed to upload image");
			}
		} catch {
			toast.error("Error uploading image");
		} finally {
			setImageUploading(false);
		}
	};
	const form = useForm({
		defaultValues: {
			name: product.name,
			description: product.description ?? "",
			price: product.price,
			unit: product.unit,
			stock: product.stock,
			imageUrl: product.imageUrl ?? "",
			categoryId: product.categoryId ?? "",
			isActive: product.isActive,
		},
		validators: {
			onSubmit: ProductFormSchema,
		},
		onSubmit: ({ value }) => {
			// only send fields that actually changed
			const changed: Record<string, unknown> = {};
			for (const key in value) {
				const k = key as keyof typeof value;
				if (value[k] !== form.options.defaultValues?.[k]) {
					changed[k] = value[k];
				}
			}

			if (Object.keys(changed).length === 0) {
				toast.info("No changes to save");
				return;
			}

			mutate(changed, {
				onSuccess: () => {
					toast.success("Product updated successfully");
                    onSuccess?.()
				},
			});
		},
	});

	return (
		<Card className="w-full sm:max-w-md">
			<CardHeader>
				<CardTitle>Edit Product</CardTitle>
				<CardDescription>Update this product's details.</CardDescription>
			</CardHeader>
			<CardContent>
				<form
					id="product-edit-form"
					onSubmit={(e) => {
						e.preventDefault();
						e.stopPropagation();
						form.handleSubmit();
					}}>
					<FieldGroup>
						<form.Field
							name="name"
							children={(field) => {
								const isInvalid =
									field.state.meta.isTouched && !field.state.meta.isValid;
								return (
									<Field data-invalid={isInvalid}>
										<FieldLabel htmlFor={field.name}>Product Name</FieldLabel>
										<Input
											id={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
											aria-invalid={isInvalid}
										/>
										{isInvalid && (
											<FieldError errors={field.state.meta.errors} />
										)}
									</Field>
								);
							}}
						/>

						<form.Field
							name="description"
							children={(field) => (
								<Field>
									<FieldLabel htmlFor={field.name}>Description</FieldLabel>
									<Textarea
										id={field.name}
										value={field.state.value}
										onBlur={field.handleBlur}
										onChange={(e) => field.handleChange(e.target.value)}
										rows={3}
									/>
								</Field>
							)}
						/>

						<div className="grid grid-cols-2 gap-3">
							<form.Field
								name="price"
								children={(field) => (
									<Field>
										<FieldLabel htmlFor={field.name}>Price (Rs.)</FieldLabel>
										<Input
											id={field.name}
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) => field.handleChange(e.target.value)}
											inputMode="decimal"
										/>
									</Field>
								)}
							/>
							<form.Field
								name="stock"
								children={(field) => (
									<Field>
										<FieldLabel htmlFor={field.name}>Stock</FieldLabel>
										<Input
											id={field.name}
											type="number"
											value={field.state.value}
											onBlur={field.handleBlur}
											onChange={(e) =>
												field.handleChange(Number(e.target.value))
											}
											min={0}
										/>
									</Field>
								)}
							/>
						</div>

						<div className="grid grid-cols-2 gap-3">
							<form.Field
								name="unit"
								children={(field) => (
									<Field>
										<FieldLabel htmlFor={field.name}>Unit</FieldLabel>
										<Select
											value={field.state.value}
											onValueChange={(value) =>
												value && field.handleChange(value)
											}>
											<SelectTrigger id={field.name}>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="pcs">pcs</SelectItem>
												<SelectItem value="kg">kg</SelectItem>
												<SelectItem value="g">g</SelectItem>
												<SelectItem value="dozen">dozen</SelectItem>
												<SelectItem value="pack">pack</SelectItem>
												<SelectItem value="ltr">ltr</SelectItem>
											</SelectContent>
										</Select>
									</Field>
								)}
							/>
							<form.Field
								name="categoryId"
								children={(field) => (
									<Field>
										<FieldLabel htmlFor={field.name}>Category</FieldLabel>
										<Select
											value={field.state.value}
											onValueChange={(value) =>
												value && field.handleChange(value)
											}>
											<SelectTrigger id={field.name}>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												{categories?.map((cat) => (
													<SelectItem key={cat.id} value={cat.id}>
														{cat.name}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</Field>
								)}
							/>
						</div>

						<form.Field
							name="imageUrl"
							children={(field) => (
								<Field>
									<FieldLabel htmlFor={field.name}>Product Image</FieldLabel>

									{field.state.value && (
										<div className="relative mb-2 h-32 w-32 overflow-hidden rounded-lg border border-white/10">
											<Image
												src={field.state.value}
												alt="Product preview"
												fill
												className="object-cover"
											/>
										</div>
									)}

									<Input
										id={field.name}
										type="file"
										accept="image/*"
										disabled={imageUploading}
										onChange={(e) => handleImageUpload(e, field)}
									/>

									{imageUploading && (
										<p className="text-xs text-white/50 flex items-center gap-1.5 mt-1">
											<Spinner className="size-3" />
											Uploading...
										</p>
									)}
								</Field>
							)}
						/>
						<form.Field
							name="isActive"
							children={(field) => (
								<Field orientation="horizontal">
									<FieldLabel htmlFor={field.name}>Active</FieldLabel>
									<Switch
										id={field.name}
										checked={field.state.value}
										onCheckedChange={field.handleChange}
									/>
								</Field>
							)}
						/>
					</FieldGroup>
				</form>
			</CardContent>
			<CardFooter>
				<Field orientation="horizontal">
					<Button
						type="button"
						variant="outline"
						onClick={() => form.reset()}
						disabled={isPending}>
						Reset
					</Button>
					<Button disabled={isPending} type="submit" form="product-edit-form">
						{isPending ? <Spinner /> : "Update Product"}
					</Button>
				</Field>
			</CardFooter>
		</Card>
	);
}
