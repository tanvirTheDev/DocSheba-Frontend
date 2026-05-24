/**
 * ClinicDashboard — clinic-admin overview.
 * Counts staff + patients; appointment + revenue snapshot from recent appointments.
 */

import { Box, Grid } from "@mui/material";
import GroupsIcon from "@mui/icons-material/Groups";
import PeopleIcon from "@mui/icons-material/People";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import PaidIcon from "@mui/icons-material/Paid";
import { useQuery } from "@tanstack/react-query";
import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
import { useUsers } from "../hooks/useClinic";
import { appointmentsApi } from "@/api/appointments";
import { formatBDT } from "@/lib/format";

export default function ClinicDashboard() {
    const { data: doctors, isLoading: docLoading } = useUsers({ role: "DOCTOR", limit: 1 });
    const { data: patients, isLoading: patLoading } = useUsers({ role: "PATIENT", limit: 1 });
    const { data: appts, isLoading: apptLoading } = useQuery({
        queryKey: ["appointments", "clinic", "dashboard"],
        queryFn: () => appointmentsApi.list({ limit: 100 }),
        staleTime: 30_000,
    });

    const paidRevenue =
        appts?.appointments.filter((a) => a.paymentStatus).reduce((s, a) => s + Number(a.fee), 0) ?? 0;

    return (
        <Box>
            <PageHeader title="Clinic Overview" breadcrumbs={[{ label: "Clinic" }]} />

            <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Doctors" value={doctors?.meta.total ?? 0} icon={<GroupsIcon />} color="primary" loading={docLoading} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Patients" value={patients?.meta.total ?? 0} icon={<PeopleIcon />} color="info" loading={patLoading} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Appointments" value={appts?.meta.total ?? 0} icon={<CalendarMonthIcon />} color="default" loading={apptLoading} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Paid revenue (recent)" value={formatBDT(paidRevenue)} icon={<PaidIcon />} color="success" loading={apptLoading} />
                </Grid>
            </Grid>
        </Box>
    );
}
