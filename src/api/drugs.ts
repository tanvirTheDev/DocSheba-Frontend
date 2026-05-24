/**
 * Drug catalogue API client.
 * - Search (all roles) — autocomplete + admin table list.
 * - CRUD (admin/super-admin) — manage drug master.
 */

import { api, unwrap } from "@/api/client";
import type {
    Drug,
    DrugListResponse,
    DrugSearchResult,
    ApiMeta,
} from "@/types/api";
import type { DrugForm } from "@/types/enums";

export interface DrugSearchResponse {
    drugs: DrugSearchResult[];
    meta: ApiMeta;
}

export interface DrugSearchParams {
    search?: string;
    page?: number;
    limit?: number;
    form?: DrugForm;
}

export interface CreateDrugPayload {
    brandName: string;
    genericName?: string | null;
    drugClass?: string | null;
    strength?: string | null;
    form?: DrugForm | null;
    isActive?: boolean;
}

export type UpdateDrugPayload = Partial<CreateDrugPayload>;

const BASE = "/drugs";

export const drugsApi = {
    /** GET /drugs — autocomplete (returns minimal shape) */
    search: (search: string, limit = 20) =>
        unwrap<DrugSearchResponse>(
            api.get(BASE, { params: { search, limit } }),
        ),

    /** GET /drugs — paginated list (admin catalogue table; returns full shape via same endpoint) */
    list: (params: DrugSearchParams = {}) =>
        unwrap<DrugListResponse>(api.get(BASE, { params })),

    /** GET /drugs/:id */
    getById: (id: string) => unwrap<Drug>(api.get(`${BASE}/${id}`)),

    /** POST /drugs — admin only */
    create: (data: CreateDrugPayload) => unwrap<Drug>(api.post(BASE, data)),

    /** PATCH /drugs/:id — admin only */
    update: (id: string, data: UpdateDrugPayload) =>
        unwrap<Drug>(api.patch(`${BASE}/${id}`, data)),

    /** DELETE /drugs/:id — soft delete, sets isActive:false */
    deactivate: (id: string) => api.delete(`${BASE}/${id}`),
};
