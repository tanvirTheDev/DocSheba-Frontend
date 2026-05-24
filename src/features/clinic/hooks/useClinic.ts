/**
 * Clinic-admin hooks — users/staff, referral agents, referrals ledger.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    usersApi,
    type ListUsersParams,
    type UpdateUserPayload,
} from "@/api/users";
import {
    referralsApi,
    type ListAgentsParams,
    type AgentPayload,
    type ListReferralsParams,
    type CreateReferralPayload,
} from "@/api/referrals";
import type { AccountStatus } from "@/types/role";

// ── Users / Staff ─────────────────────────────────────────────────────────────

export function useUsers(params: ListUsersParams = {}) {
    return useQuery({
        queryKey: ["users", params],
        queryFn: () => usersApi.list(params),
        staleTime: 30_000,
    });
}

export function useUserMutations() {
    const qc = useQueryClient();
    const invalidate = () => qc.invalidateQueries({ queryKey: ["users"] });
    return {
        update: useMutation({
            mutationFn: ({ id, data }: { id: string; data: UpdateUserPayload }) =>
                usersApi.update(id, data),
            onSuccess: invalidate,
        }),
        changeStatus: useMutation({
            mutationFn: ({ id, status }: { id: string; status: AccountStatus }) =>
                usersApi.changeStatus(id, status),
            onSuccess: invalidate,
        }),
        deactivate: useMutation({
            mutationFn: (id: string) => usersApi.deactivate(id),
            onSuccess: invalidate,
        }),
        assignAssistant: useMutation({
            mutationFn: ({ doctorId, assistantId }: { doctorId: string; assistantId: string }) =>
                usersApi.assignAssistant(doctorId, assistantId),
            onSuccess: invalidate,
        }),
        removeAssistant: useMutation({
            mutationFn: ({ doctorId, assistantId }: { doctorId: string; assistantId: string }) =>
                usersApi.removeAssistant(doctorId, assistantId),
            onSuccess: invalidate,
        }),
    };
}

export function useDoctorAssistants(doctorId: string | undefined) {
    return useQuery({
        queryKey: ["assistants", doctorId],
        queryFn: () => usersApi.listAssistants(doctorId!),
        enabled: !!doctorId,
    });
}

// ── Referral Agents ───────────────────────────────────────────────────────────

export function useReferralAgents(params: ListAgentsParams = {}) {
    return useQuery({
        queryKey: ["referralAgents", params],
        queryFn: () => referralsApi.listAgents(params),
        staleTime: 30_000,
    });
}

export function useReferralAgentMutations() {
    const qc = useQueryClient();
    const invalidate = () => qc.invalidateQueries({ queryKey: ["referralAgents"] });
    return {
        create: useMutation({
            mutationFn: (data: AgentPayload) => referralsApi.createAgent(data),
            onSuccess: invalidate,
        }),
        update: useMutation({
            mutationFn: ({ id, data }: { id: string; data: Partial<AgentPayload> }) =>
                referralsApi.updateAgent(id, data),
            onSuccess: invalidate,
        }),
        deactivate: useMutation({
            mutationFn: (id: string) => referralsApi.deactivateAgent(id),
            onSuccess: invalidate,
        }),
    };
}

// ── Referrals ledger ──────────────────────────────────────────────────────────

export function useReferrals(params: ListReferralsParams = {}) {
    return useQuery({
        queryKey: ["referrals", params],
        queryFn: () => referralsApi.listReferrals(params),
        staleTime: 30_000,
    });
}

export function useReferralMutations() {
    const qc = useQueryClient();
    const invalidate = () => qc.invalidateQueries({ queryKey: ["referrals"] });
    return {
        create: useMutation({
            mutationFn: (data: CreateReferralPayload) => referralsApi.createReferral(data),
            onSuccess: invalidate,
        }),
        markPaid: useMutation({
            mutationFn: (id: string) => referralsApi.markPaid(id),
            onSuccess: invalidate,
        }),
    };
}
