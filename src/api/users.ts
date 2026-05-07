/**
 * Users API client.
 * Endpoints: GET / (list, role-scoped)
 * Note: The authorize guard on GET / is currently commented out on the backend,
 * so any authenticated user can list users (used for patient doctor-picker).
 */

import { api } from "@/api/client";
import type { ApiMeta } from "@/types/api";
import type { Role } from "@/types/role";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface UserListItem {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: Role;
    verified: boolean;
    status: string;
    createdAt: string;
    updatedAt: string;
}

export interface UserListResponse {
    users: UserListItem[];
    meta: ApiMeta;
}

export interface ListUsersParams {
    page?: number;
    limit?: number;
    role?: Role;
    status?: string;
    search?: string;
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
};
