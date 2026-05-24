/**
 * Users API client.
 * Endpoints: GET / (list, role-scoped)
 * Note: The authorize guard on GET / is currently commented out on the backend,
 * so any authenticated user can list users (used for patient doctor-picker).
 */

import { api, unwrap } from "@/api/client";
import type { ApiMeta, AdminUser, AdminUserListResponse, AssistantLink } from "@/types/api";
import type { Role, AccountStatus } from "@/types/role";

// ─── Types ────────────────────────────────────────────────────────────────────

// Backend userSelect matches AdminUser exactly — alias for back-compat.
export type UserListItem = AdminUser;
export type UserListResponse = AdminUserListResponse;

export interface ListUsersParams {
    page?: number;
    limit?: number;
    role?: Role;
    status?: AccountStatus;
    search?: string;
}

export interface UpdateUserPayload {
    name?: string;
    phone?: string;
}

// ─── Client ───────────────────────────────────────────────────────────────────

export const usersApi = {
    /**
     * GET /users
     * Backend envelope: { data: User[], meta: ApiMeta }
     * meta is a sibling of data, same pattern as appointments list.
     */
    list: async (params?: ListUsersParams): Promise<UserListResponse> => {
        const res = await api.get<{
            data: UserListItem[];
            meta: ApiMeta;
            success: boolean;
        }>("/users", { params });
        return {
            users: res.data.data,
            meta: res.data.meta,
        };
    },

    /** GET /users/:id */
    getById: (id: string) => unwrap<AdminUser>(api.get(`/users/${id}`)),

    /** PATCH /users/:id — name/phone */
    update: (id: string, data: UpdateUserPayload) =>
        unwrap<AdminUser>(api.patch(`/users/${id}`, data)),

    /** PATCH /users/:id/status */
    changeStatus: (id: string, status: AccountStatus) =>
        unwrap<AdminUser>(api.patch(`/users/${id}/status`, { status })),

    /** DELETE /users/:id — soft deactivate (status → INACTIVE) */
    deactivate: (id: string) => api.delete(`/users/${id}`),

    // ── Doctor ↔ Assistant ──────────────────────────────────────────────────
    /** GET /users/doctors/:doctorId/assistants */
    listAssistants: (doctorId: string) =>
        unwrap<AssistantLink[]>(api.get(`/users/doctors/${doctorId}/assistants`)),

    /** POST /users/doctors/:doctorId/assistants — link assistant user */
    assignAssistant: (doctorId: string, assistantId: string) =>
        unwrap<AssistantLink>(
            api.post(`/users/doctors/${doctorId}/assistants`, { assistantId }),
        ),

    /** DELETE /users/doctors/:doctorId/assistants/:assistantId */
    removeAssistant: (doctorId: string, assistantId: string) =>
        api.delete(`/users/doctors/${doctorId}/assistants/${assistantId}`),
};
