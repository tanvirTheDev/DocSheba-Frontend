/**
 * Referrals API client — Phase 8 (Clinic Admin).
 * Two resources: referral-agents (CRUD) and referrals (ledger).
 * Both lists return { success, data, meta } siblings.
 */

import { api, unwrap } from "@/api/client";
import type {
    ReferralAgent,
    ReferralAgentListResponse,
    Referral,
    ReferralListResponse,
} from "@/types/api";
import type { ReferralAgentType, CommissionType } from "@/types/enums";

// ── Agents ──────────────────────────────────────────────────────────────────

export interface ListAgentsParams {
    page?: number;
    limit?: number;
    agentType?: ReferralAgentType;
    isActive?: boolean;
}

export interface AgentPayload {
    name: string;
    phone?: string | null;
    email?: string | null;
    organization?: string | null;
    agentType?: ReferralAgentType;
    commissionType?: CommissionType;
    commissionValue?: number | null;
    notes?: string | null;
    isActive?: boolean;
}

// ── Referrals ───────────────────────────────────────────────────────────────

export interface ListReferralsParams {
    page?: number;
    limit?: number;
    agentId?: string;
    isPaid?: boolean;
}

export interface CreateReferralPayload {
    agentId: string;
    appointmentId: string;
    notes?: string | null;
}

export const referralsApi = {
    // ── Agents ────────────────────────────────────────────────────────────────
    listAgents: async (params: ListAgentsParams = {}): Promise<ReferralAgentListResponse> => {
        const res = await api.get<{ data: ReferralAgent[]; meta: ReferralAgentListResponse["meta"] }>(
            "/referral-agents",
            { params },
        );
        return { agents: res.data.data, meta: res.data.meta };
    },
    getAgent: (id: string) => unwrap<ReferralAgent>(api.get(`/referral-agents/${id}`)),
    createAgent: (data: AgentPayload) =>
        unwrap<ReferralAgent>(api.post("/referral-agents", data)),
    updateAgent: (id: string, data: Partial<AgentPayload>) =>
        unwrap<ReferralAgent>(api.patch(`/referral-agents/${id}`, data)),
    deactivateAgent: (id: string) => api.delete(`/referral-agents/${id}`),

    // ── Referrals ───────────────────────────────────────────────────────────────
    listReferrals: async (params: ListReferralsParams = {}): Promise<ReferralListResponse> => {
        const res = await api.get<{ data: Referral[]; meta: ReferralListResponse["meta"] }>(
            "/referrals",
            { params },
        );
        return { referrals: res.data.data, meta: res.data.meta };
    },
    createReferral: (data: CreateReferralPayload) =>
        unwrap<Referral>(api.post("/referrals", data)),
    /** PATCH /referrals/:id/pay — mark commission paid */
    markPaid: (id: string) =>
        unwrap<Referral>(api.patch(`/referrals/${id}/pay`, { isPaid: true })),
};
