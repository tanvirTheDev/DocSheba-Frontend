/**
 * AdminDashboard — platform KPIs (Super Admin).
 * MRR/ARR + tenant counts derived from subscriptions; revenue from paid invoices.
 */

import { Box, Grid, Alert } from "@mui/material";
import GroupsIcon from "@mui/icons-material/Groups";
import PaidIcon from "@mui/icons-material/Paid";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import HourglassEmptyIcon from "@mui/icons-material/HourglassEmpty";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import { useSubscriptions, useInvoices } from "../hooks/useAdmin";
import { formatBDT } from "@/lib/format";
import type { Subscription } from "@/types/api";

function monthlyValue(s: Subscription): number {
    if (s.status !== "ACTIVE") return 0;
    return s.billingCycle === "YEARLY" ? s.plan.yearlyPrice / 12 : s.plan.monthlyPrice;
}

export default function AdminDashboard() {
    const { data: subs, isLoading: subLoading } = useSubscriptions();
    const { data: invoiceData, isLoading: invLoading } = useInvoices({ status: "PAID", limit: 100 });

    const mrr = subs?.reduce((sum, s) => sum + monthlyValue(s), 0) ?? 0;
    const arr = mrr * 12;
    const total = subs?.length ?? 0;
    const active = subs?.filter((s) => s.status === "ACTIVE").length ?? 0;
    const trial = subs?.filter((s) => s.status === "TRIAL").length ?? 0;
    const pastDue = subs?.filter((s) => s.status === "PAST_DUE").length ?? 0;
    const paidRevenue = invoiceData?.invoices.reduce((sum, i) => sum + Number(i.amount), 0) ?? 0;

    return (
        <Box>
            <PageHeader
                title="Platform Overview"
                breadcrumbs={[{ label: "Admin" }]}
            />

            <Alert severity="info" variant="outlined" sx={{ mb: 2 }}>
                KPIs computed client-side from subscriptions + paid invoices. MRR counts ACTIVE subscriptions only.
            </Alert>

            <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard title="MRR" value={formatBDT(mrr)} icon={<TrendingUpIcon />} color="primary" loading={subLoading} />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard title="ARR" value={formatBDT(arr)} icon={<PaidIcon />} color="success" loading={subLoading} />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <StatCard title="Paid revenue" value={formatBDT(paidRevenue)} icon={<ReceiptLongIcon />} color="info" loading={invLoading} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Total tenants" value={total} icon={<GroupsIcon />} color="default" loading={subLoading} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Active" value={active} icon={<GroupsIcon />} color="success" loading={subLoading} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="On trial" value={trial} icon={<HourglassEmptyIcon />} color="warning" loading={subLoading} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Past due" value={pastDue} icon={<WarningAmberIcon />} color="error" loading={subLoading} />
                </Grid>
            </Grid>
        </Box>
    );
}
