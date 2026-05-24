/**
 * Audit Logs API client — Phase 9.
 * Backend returns { success, message, data, meta } — data + meta siblings.
 */

import { api } from "@/api/client";
import type { AuditLog, AuditLogListResponse } from "@/types/api";
import type { AuditAction } from "@/types/enums";

export interface ListAuditLogsParams {
    page?: number;
    limit?: number;
    userId?: string;
    action?: AuditAction;
    tableName?: string;
    from?: string; // ISO date
    to?: string;
}

export const auditLogsApi = {
    /** GET /audit-logs — { data, meta } siblings under success envelope */
    list: async (params: ListAuditLogsParams = {}): Promise<AuditLogListResponse> => {
        const res = await api.get<{ data: AuditLog[]; meta: AuditLogListResponse["meta"] }>(
            "/audit-logs",
            { params },
        );
        return { logs: res.data.data, meta: res.data.meta };
    },

    /** GET /audit-logs/:id */
    getById: async (id: string): Promise<AuditLog> => {
        const res = await api.get<{ data: AuditLog }>(`/audit-logs/${id}`);
        return res.data.data;
    },
};
