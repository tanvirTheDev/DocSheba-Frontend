/**
 * Invoices API client — Phase 9.
 * NOTE: backend invoice controllers return BARE payloads (no {success,data}).
 *  - list:    res.data = { data: Invoice[], meta }
 *  - getById: res.data = Invoice
 *  - update:  res.data = Invoice
 */

import { api } from "@/api/client";
import type { Invoice, InvoiceListResponse } from "@/types/api";
import type { PaymentStatus, PaymentMethod } from "@/types/enums";

export interface ListInvoicesParams {
    page?: number;
    limit?: number;
    subscriptionId?: string;
    status?: PaymentStatus;
}

export interface UpdateInvoicePayload {
    status: PaymentStatus;
    transactionId?: string;
    method?: PaymentMethod;
    paidAt?: string; // ISO — required when status=PAID
}

export const invoicesApi = {
    /** GET /invoices — { data, meta } bare */
    list: async (params: ListInvoicesParams = {}): Promise<InvoiceListResponse> => {
        const res = await api.get<{ data: Invoice[]; meta: InvoiceListResponse["meta"] }>(
            "/invoices",
            { params },
        );
        return { invoices: res.data.data, meta: res.data.meta };
    },

    /** GET /invoices/:id — bare invoice */
    getById: async (id: string): Promise<Invoice> => {
        const res = await api.get<Invoice>(`/invoices/${id}`);
        return res.data;
    },

    /** PATCH /invoices/:id — mark paid / update status (bare invoice) */
    update: async (id: string, data: UpdateInvoicePayload): Promise<Invoice> => {
        const res = await api.patch<Invoice>(`/invoices/${id}`, data);
        return res.data;
    },
};
