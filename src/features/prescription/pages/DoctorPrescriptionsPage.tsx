/**
 * DoctorPrescriptionsPage — list of prescriptions for the logged-in doctor.
 * Fetches GET /prescriptions with doctor-scoped query.
 */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Alert,
    Box,
    Chip,
    CircularProgress,
    Divider,
    InputAdornment,
    List,
    ListItemButton,
    ListItemText,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import { useQuery } from "@tanstack/react-query";
import { api, unwrap } from "@/api/client";
import PageHeader from "@/components/PageHeader";
import PrescriptionStatusChip from "../components/PrescriptionStatusChip";
import type { PrescriptionSummary, ApiMeta } from "@/types/api";
import { formatDateTime } from "@/lib/format";

interface ListResponse {
    prescriptions: PrescriptionSummary[];
    meta: ApiMeta;
}

function usePrescriptionList(search: string, page: number) {
    return useQuery({
        queryKey: ["prescriptions", "list", search, page],
        queryFn: () =>
            unwrap<ListResponse>(
                api.get("/prescriptions", { params: { search: search || undefined, page, limit: 20 } }),
            ),
        staleTime: 30_000,
    });
}

export default function DoctorPrescriptionsPage() {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [page] = useState(1);

    const { data, isLoading, isError } = usePrescriptionList(search, page);

    return (
        <Box maxWidth={800}>
            <PageHeader
                title="Prescriptions"
                breadcrumbs={[
                    { label: "Dashboard", to: "/dashboard" },
                    { label: "Prescriptions" },
                ]}
            />

            <TextField
                size="small"
                placeholder="Search prescriptions…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
                sx={{ mb: 2, width: 320 }}
            />

            {isLoading && (
                <Box display="flex" justifyContent="center" pt={4}>
                    <CircularProgress />
                </Box>
            )}

            {isError && (
                <Alert severity="error">Failed to load prescriptions.</Alert>
            )}

            {data && data.prescriptions.length === 0 && (
                <Box textAlign="center" py={6}>
                    <DescriptionOutlinedIcon sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
                    <Typography color="text.secondary">No prescriptions yet.</Typography>
                </Box>
            )}

            {data && data.prescriptions.length > 0 && (
                <>
                    <List disablePadding sx={{ border: "1px solid", borderColor: "divider", borderRadius: 2, overflow: "hidden" }}>
                        {data.prescriptions.map((px, idx) => (
                            <Box key={px.id}>
                                {idx > 0 && <Divider />}
                                <ListItemButton
                                    onClick={() => navigate(`/dashboard/prescriptions/${px.id}`)}
                                    sx={{ py: 1.25, px: 2 }}
                                >
                                    <ListItemText
                                        primary={
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Typography variant="body2" fontWeight={600}>
                                                    {px.id.slice(-8).toUpperCase()}
                                                </Typography>
                                                {px.appointment?.doctor && (
                                                    <Typography variant="body2" color="text.secondary">
                                                        — {px.appointment.chiefComplaint ?? "No chief complaint"}
                                                    </Typography>
                                                )}
                                            </Stack>
                                        }
                                        secondary={
                                            <Stack direction="row" spacing={1} alignItems="center" mt={0.25}>
                                                <Typography variant="caption" color="text.secondary">
                                                    {formatDateTime(px.createdAt)}
                                                </Typography>
                                                {px.appointment?.appointmentDate && (
                                                    <Chip
                                                        label={formatDateTime(px.appointment.appointmentDate)}
                                                        size="small"
                                                        variant="outlined"
                                                        sx={{ height: 18, fontSize: 11 }}
                                                    />
                                                )}
                                            </Stack>
                                        }
                                    />
                                    <PrescriptionStatusChip status={px.status} />
                                </ListItemButton>
                            </Box>
                        ))}
                    </List>

                    <Typography variant="caption" color="text.secondary" mt={1} display="block">
                        {data.meta.total} total
                    </Typography>
                </>
            )}
        </Box>
    );
}
