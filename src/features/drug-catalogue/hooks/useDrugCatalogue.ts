/**
 * Drug catalogue hooks — admin manages the master list.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    drugsApi,
    type CreateDrugPayload,
    type UpdateDrugPayload,
    type DrugSearchParams,
} from "@/api/drugs";

const keys = {
    list: (params: DrugSearchParams) => ["drugs", "list", params] as const,
    detail: (id: string) => ["drugs", "detail", id] as const,
};

export function useDrugList(params: DrugSearchParams = {}) {
    return useQuery({
        queryKey: keys.list(params),
        queryFn: () => drugsApi.list(params),
        staleTime: 30_000,
    });
}

export function useDrugMutations() {
    const qc = useQueryClient();
    const invalidate = () => qc.invalidateQueries({ queryKey: ["drugs"] });
    return {
        create: useMutation({
            mutationFn: (data: CreateDrugPayload) => drugsApi.create(data),
            onSuccess: invalidate,
        }),
        update: useMutation({
            mutationFn: ({ id, data }: { id: string; data: UpdateDrugPayload }) =>
                drugsApi.update(id, data),
            onSuccess: invalidate,
        }),
        deactivate: useMutation({
            mutationFn: (id: string) => drugsApi.deactivate(id),
            onSuccess: invalidate,
        }),
    };
}
