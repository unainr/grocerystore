import { client } from "@/lib/hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono/client";
import { toast } from "sonner";
type ResponseType = InferResponseType<
	(typeof client.api.products)[":id"]["$delete"]
>;
export const useDeleteProducts = (id: string) => {
	const queryClient = useQueryClient();
	return useMutation<ResponseType, Error>({
		mutationFn: async () => {
			const response = await client.api.products[":id"]["$delete"]({
				param: { id },
			});
			if (!response.ok) toast.error("Failed to delete product");

			return await response.json();
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["products"] });
		},
		onError: () => {
      toast.error("Failed to delete products");
    },
	});
};
