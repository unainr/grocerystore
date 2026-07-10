import { client } from "@/lib/hono";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferRequestType, InferResponseType } from "hono/client";
import { toast } from "sonner";
type ResponseType = InferResponseType<typeof client.api.products[":id"]["$patch"]>;
type RequestType = InferRequestType<typeof client.api.products[":id"]["$patch"]>["json"];

export const useUpdateProducts = (id:string) => {
    const queryClient = useQueryClient();
    return useMutation<ResponseType, Error, RequestType>({
        mutationFn: async (json) => {
            const response = await client.api.products[":id"]["$patch"]({
                param:{id},
                json
            })
            if (!response.ok) toast.error("Failed to update product");
            return await response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["products"] });
        },
    });
};
