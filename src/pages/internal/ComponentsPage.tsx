/**
 * ComponentsPage — dev-only visual catalogue of shared UI primitives.
 * Accessible at /internal/components (guarded to dev mode in routes).
 *
 * NOT shipped to production. Useful for:
 *  - Quick visual regression checks
 *  - Onboarding new devs
 *  - Screenshot diffing in CI
 */

import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    Divider,
    Grid,
    Stack,
    Typography,
} from "@mui/material";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PeopleIcon from "@mui/icons-material/People";
import PaymentsIcon from "@mui/icons-material/Payments";

import PageHeader from "@/components/PageHeader";
import SectionCard from "@/components/SectionCard";
import StatCard from "@/components/StatCard";
import StatusChip from "@/components/StatusChip";
import RoleBadge from "@/components/RoleBadge";
import EmptyState from "@/components/EmptyState";
import ConfirmDialog from "@/components/ConfirmDialog";
import DataTable, { type Column } from "@/components/DataTable";
import FilterBar from "@/components/FilterBar";

// ─── Helpers ──────────────────────────────────────────────────────────────────

interface DemoRow extends Record<string, unknown> {
    id: number;
    name: string;
    status: string;
    role: string;
}

const DEMO_ROWS: DemoRow[] = [
    { id: 1, name: "Dr. Rahim", status: "ACTIVE", role: "DOCTOR" },
    { id: 2, name: "Karim Ahmed", status: "PENDING", role: "PATIENT" },
    { id: 3, name: "Sara Islam", status: "INACTIVE", role: "DOCTOR_ASSISTANT" },
];

const COLUMNS: Column<DemoRow>[] = [
    { id: "name", label: "Name", sortable: true },
    { id: "status", label: "Status", render: (r) => <StatusChip value={r.status as never} /> },
    { id: "role", label: "Role", render: (r) => <RoleBadge userRole={r.role as never} /> },
];

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <Box mb={5}>
            <Typography variant="h6" fontWeight={700} mb={2} color="text.secondary">
                {title}
            </Typography>
            {children}
        </Box>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ComponentsPage() {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);

    return (
        <Box maxWidth={1100} mx="auto">
            <Alert severity="warning" sx={{ mb: 3 }}>
                <strong>Dev only</strong> — this page is not accessible in production.
            </Alert>

            <PageHeader
                title="Component Catalogue"
                subtitle="Phase 3 shared UI primitives — visual reference"
                breadcrumbs={[{ label: "Internal" }, { label: "Components" }]}
            />

            {/* ── StatusChip ── */}
            <Section title="StatusChip">
                <Stack direction="row" flexWrap="wrap" gap={1}>
                    {/* Appointment */}
                    {(["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"] as const).map(
                        (v) => <StatusChip key={v} value={v} />,
                    )}
                    <Divider orientation="vertical" flexItem />
                    {/* Payment */}
                    {(["PENDING", "PAID", "FAILED", "REFUNDED"] as const).map(
                        (v) => <StatusChip key={v} value={v} />,
                    )}
                    <Divider orientation="vertical" flexItem />
                    {/* Prescription */}
                    {(["DRAFT", "FINALIZED", "PRINTED"] as const).map(
                        (v) => <StatusChip key={v} value={v} />,
                    )}
                    <Divider orientation="vertical" flexItem />
                    {/* Subscription */}
                    {(["ACTIVE", "TRIAL", "PAST_DUE", "EXPIRED", "CANCELLED"] as const).map(
                        (v) => <StatusChip key={v} value={v} />,
                    )}
                    <Divider orientation="vertical" flexItem />
                    {/* Account */}
                    {(["ACTIVE", "PENDING", "INACTIVE", "SUSPENDED"] as const).map(
                        (v) => <StatusChip key={v} value={v} />,
                    )}
                </Stack>
            </Section>

            {/* ── RoleBadge ── */}
            <Section title="RoleBadge">
                <Stack direction="row" flexWrap="wrap" gap={1}>
                    {(["PATIENT", "DOCTOR", "DOCTOR_ASSISTANT", "ADMIN", "SUPER_ADMIN"] as const).map(
                        (r) => <RoleBadge key={r} userRole={r} />,
                    )}
                </Stack>
            </Section>

            {/* ── StatCard ── */}
            <Section title="StatCard">
                <Grid container spacing={2}>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard
                            title="Today's Appointments"
                            value={24}
                            icon={<CalendarMonthIcon />}
                            color="primary"
                            trend={{ value: 12, direction: "up", label: "vs last week" }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard
                            title="Active Patients"
                            value="1,240"
                            icon={<PeopleIcon />}
                            color="success"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard
                            title="Revenue (BDT)"
                            value="৳48,500"
                            icon={<PaymentsIcon />}
                            color="warning"
                            trend={{ value: -3, direction: "down", label: "vs last month" }}
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <StatCard title="Loading…" value={null} loading icon={<PeopleIcon />} />
                    </Grid>
                </Grid>
            </Section>

            {/* ── SectionCard ── */}
            <Section title="SectionCard">
                <SectionCard
                    title="Card with header"
                    subtitle="Optional subtitle here"
                    actions={<Button size="small" variant="outlined">Action</Button>}
                >
                    <Typography variant="body2">Card body content goes here.</Typography>
                </SectionCard>
            </Section>

            {/* ── EmptyState ── */}
            <Section title="EmptyState">
                <Box border="1px dashed" borderColor="divider" borderRadius={2}>
                    <EmptyState
                        title="No appointments yet"
                        description="Book your first appointment to get started."
                        action={<Button variant="contained">Book now</Button>}
                    />
                </Box>
            </Section>

            {/* ── ConfirmDialog ── */}
            <Section title="ConfirmDialog">
                <Button variant="outlined" color="error" onClick={() => setConfirmOpen(true)}>
                    Open confirm dialog
                </Button>
                <ConfirmDialog
                    open={confirmOpen}
                    title="Delete this record?"
                    message="This action cannot be undone and the data will be permanently removed."
                    confirmLabel="Delete"
                    onConfirm={() => setConfirmOpen(false)}
                    onCancel={() => setConfirmOpen(false)}
                />
            </Section>

            {/* ── FilterBar + DataTable ── */}
            <Section title="FilterBar + DataTable">
                <SectionCard noPadding>
                    <Box px={2} pt={2}>
                        <FilterBar
                            search={search}
                            onSearchChange={setSearch}
                            placeholder="Search users…"
                        />
                    </Box>
                    <DataTable
                        columns={COLUMNS}
                        rows={DEMO_ROWS.filter(
                            (r) =>
                                !search ||
                                r.name.toLowerCase().includes(search.toLowerCase()),
                        )}
                        totalCount={DEMO_ROWS.length}
                        page={page}
                        pageSize={pageSize}
                        onPageChange={setPage}
                        onPageSizeChange={setPageSize}
                        emptyTitle="No users match your search"
                    />
                </SectionCard>
            </Section>
        </Box>
    );
}
