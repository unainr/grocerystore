import {client} from "@/lib/hono";
import {useQuery} from "@tanstack/react-query";

export const useProduct = () => {
    return useQuery({
        queryKey: ["products"],
        queryFn: async () => {
            const res = await client.api.products.$get();
            if (!res.ok) throw new Error("Failed");
            const [data] = await res.json();
            return data;
        }
    })
}