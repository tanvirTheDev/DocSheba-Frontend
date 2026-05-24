/**
 * Subscriptions API client — Phase 9.
 * Backend uses standard { success, message, data } envelope → unwrap() works.
 */

import { api, unwrap } from "@/api/client";
import type { Subscription } from "@/types/api";
import type { BillingCycle } from "@/types/enums";

export interface CreateSubscriptionPayload {
    planId: string;
    billingCycle?: BillingCycle;
    autoRenew?: boolean;
    trialEndsAt?: string;
}

export interface UpdateSubscriptionPayload {
    planId?: string;
    billingCycle?: BillingCycle;
    autoRenew?: boolean;
}

export const subscriptionsApi = {
    /** GET /subscriptions/me — own subscription (or null) */
    getMine: () => unwrap<Subscription | null>(api.get("/subscriptions/me")),

    /** GET /subscriptions — all (SUPER_ADMIN) or own */
    list: () => unwrap<Subscription[]>(api.get("/subscriptions")),

    /** GET /subscriptions/:id */
    getById: (id: string) => unwrap<Subscription>(api.get(`/subscriptions/${id}`)),

    /** POST /subscriptions — create for own account */
    create: (data: CreateSubscriptionPayload) =>
        unwrap<Subscription>(api.post("/subscriptions", data)),

    /** POST /subscriptions/user/:id — create for any user (ADMIN/SUPER_ADMIN) */
    createForUser: (userId: string, data: CreateSubscriptionPayload) =>
        unwrap<Subscription>(api.post(`/subscriptions/user/${userId}`, data)),

    /** PATCH /subscriptions/:id — upgrade/downgrade/toggle autoRenew */
    update: (id: string, data: UpdateSubscriptionPayload) =>
        unwrap<Subscription>(api.patch(`/subscriptions/${id}`, data)),

    /** POST /subscriptions/:id/cancel */
    cancel: (id: string, cancellationNote?: string) =>
        unwrap<Subscription>(
            api.post(`/subscriptions/${id}/cancel`, { cancellationNote }),
        ),
};
