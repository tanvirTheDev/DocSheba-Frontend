/**
 * Super-admin hooks — SaaS plans, subscriptions, invoices, audit logs.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { saasPlansApi, type SaasPlanPayload } from "@/api/saasPlans";
import {
    subscriptionsApi,
    type UpdateSubscriptionPayload,
} from "@/api/subscriptions";
import {
    invoicesApi,
    type ListInvoicesParams,
    type UpdateInvoicePayload,
} from "@/api/invoices";
import { auditLogsApi, type ListAuditLogsParams } from "@/api/auditLogs";

// ── SaaS Plans ──────────────────────────────────────────────────────────────

const planKeys = { all: ["saasPlans"] as const };

export function useSaasPlans() {
    return useQuery({ queryKey: planKeys.all, queryFn: saasPlansApi.list });
}

export function useSaasPlanMutations() {
    const qc = useQueryClient();
    const invalidate = () => qc.invalidateQueries({ queryKey: planKeys.all });
    return {
        create: useMutation({
            mutationFn: (data: SaasPlanPayload) => saasPlansApi.create(data),
            onSuccess: invalidate,
        }),
        update: useMutation({
            mutationFn: ({ id, data }: { id: string; data: Partial<SaasPlanPayload> }) =>
                saasPlansApi.update(id, data),
            onSuccess: invalidate,
        }),
        deactivate: useMutation({
            mutationFn: (id: string) => saasPlansApi.deactivate(id),
            onSuccess: invalidate,
        }),
    };
}

// ── Subscriptions ───────────────────────────────────────────────────────────

const subKeys = { all: ["subscriptions"] as const };

export function useSubscriptions() {
    return useQuery({ queryKey: subKeys.all, queryFn: subscriptionsApi.list });
}

export function useMySubscription() {
    return useQuery({
        queryKey: ["subscriptions", "me"],
        queryFn: subscriptionsApi.getMine,
    });
}

export function useSubscriptionMutations() {
    const qc = useQueryClient();
    const invalidate = () => qc.invalidateQueries({ queryKey: subKeys.all });
    return {
        update: useMutation({
            mutationFn: ({ id, data }: { id: string; data: UpdateSubscriptionPayload }) =>
                subscriptionsApi.update(id, data),
            onSuccess: invalidate,
        }),
        cancel: useMutation({
            mutationFn: ({ id, note }: { id: string; note?: string }) =>
                subscriptionsApi.cancel(id, note),
            onSuccess: invalidate,
        }),
    };
}

// ── Invoices ────────────────────────────────────────────────────────────────

export function useInvoices(params: ListInvoicesParams = {}) {
    return useQuery({
        queryKey: ["invoices", params],
        queryFn: () => invoicesApi.list(params),
        staleTime: 30_000,
    });
}

export function useInvoiceMutations() {
    const qc = useQueryClient();
    return {
        update: useMutation({
            mutationFn: ({ id, data }: { id: string; data: UpdateInvoicePayload }) =>
                invoicesApi.update(id, data),
            onSuccess: () => qc.invalidateQueries({ queryKey: ["invoices"] }),
        }),
    };
}

// ── Audit Logs ──────────────────────────────────────────────────────────────

export function useAuditLogs(params: ListAuditLogsParams = {}) {
    return useQuery({
        queryKey: ["auditLogs", params],
        queryFn: () => auditLogsApi.list(params),
        staleTime: 30_000,
    });
}
