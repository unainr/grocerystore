"use client";

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { useDeleteProducts } from "../../hooks/use-delete-products";
import { Icon, Icons } from "@/components/icons";

type DeleteProductDialogProps = {
	productId: string;
	productName: string;
};

export function DeleteProductDialog({
	productId,
	productName,
}: DeleteProductDialogProps) {
	const { mutate, isPending } = useDeleteProducts(productId);

	const handleDelete = () => {
		mutate(undefined, {
			onSuccess: () => {
				toast.success("Product deleted successfully");
			},
		});
	};

	return (
		<AlertDialog>
			<AlertDialogTrigger
				render={
					<Button
						variant="ghost"
						size="icon"
						className="text-red-500 hover:bg-red-500/10 hover:text-red-500"
					>
						<Icon icon={Icons.delete} size={16} />
					</Button>
				}
			/>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Delete "{productName}"?</AlertDialogTitle>
					<AlertDialogDescription>
						This action cannot be undone. This will permanently delete the
						product from your store.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
					<AlertDialogAction
						onClick={handleDelete}
						disabled={isPending}
						className="bg-red-600 text-white hover:bg-red-700"
					>
						{isPending ? <Spinner /> : "Delete"}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
}