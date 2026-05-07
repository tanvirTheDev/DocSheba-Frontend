/**
 * Drug catalogue API client.
 * GET /drugs?search=... — autocomplete for Rx section.
 */

import { api, unwrap } from "@/api/client";
import type { DrugSearchResult, ApiMeta } from "@/types/api";

export interface DrugSearchResponse {
    drugs: DrugSearchResult[];
    meta: ApiMeta;
}

export const drugsApi = {
    /** GET /drugs?search=&limit= — returns active drugs matching the query */
    search: (search: string, limit = 20) =>
        unwrap<DrugSearchResponse>(
            api.get("/drugs", { params: { search, limit } }),
        ),
};
