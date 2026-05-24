/**
 * PatientsPage — clinic patient directory.
 * Search patients; click → profile drawer (regNo, DOB, sex, blood, address, vitals).
 */

import { useState } from "react";
import {
    Alert,
    Box,
    CircularProgress,
    Divider,
    Drawer,
    InputAdornment,
    List,
    ListItemButton,
    ListItemText,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { useQuery } from "@tanstack/react-query";
import PageHeader from "@/components/PageHeader";
import { useUsers } from "../hooks/useClinic";
import { patientsApi } from "@/api/patients";
import { formatDate } from "@/lib/format";
import type { AdminUser } from "@/types/api";

function ProfileRow({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <Stack direction="row" spacing={1}>
            <Typography variant="caption" color="text.secondary" sx={{ minWidth: 90 }}>{label}</Typography>
            <Typography variant="body2">{value ?? "—"}</Typography>
        </Stack>
    );
}

function PatientProfilePanel({ userId }: { userId: string }) {
    const { data, isLoading, isError } = useQuery({
        queryKey: ["patientProfile", userId],
        queryFn: () => patientsApi.getProfile(userId),
    });

    if (isLoading) return <Box display="flex" justifyContent="center" py={3}><CircularProgress size={24} /></Box>;
    if (isError || !data) return <Alert severity="info">No profile on file.</Alert>;

    return (
        <Stack spacing={0.75}>
            <ProfileRow label="Reg no" value={data.regNo} />
            <ProfileRow label="DOB" value={data.dateOfBirth ? formatDate(data.dateOfBirth) : null} />
            <ProfileRow label="Sex" value={data.sex} />
            <ProfileRow label="Blood" value={data.bloodGroup} />
            <ProfileRow label="Address" value={data.address} />
            <ProfileRow label="Weight" value={data.weightKg ? `${data.weightKg} kg` : null} />
            <ProfileRow label="Height" value={data.heightCm ? `${data.heightCm} cm` : null} />
        </Stack>
    );
}

export default function PatientsPage() {
    const [search, setSearch] = useState("");
    const [selected, setSelected] = useState<AdminUser | null>(null);

    const { data, isLoading, isError } = useUsers({ role: "PATIENT", search: search || undefined, limit: 50 });

    return (
        <Box>
            <PageHeader title="Patients" breadcrumbs={[{ label: "Clinic", to: "/clinic" }, { label: "Patients" }]} />

            <TextField
                size="small"
                placeholder="Search name / phone / email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
                sx={{ mb: 2, width: 320 }}
            />

            {isLoading && <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>}
            {isError && <Alert severity="error">Failed to load patients.</Alert>}

            {data && (
                <List disablePadding sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1, overflow: "hidden" }}>
                    {data.users.length === 0 && (
                        <Box py={3} textAlign="center"><Typography color="text.secondary">No patients found.</Typography></Box>
                    )}
                    {data.users.map((u, idx) => (
                        <Box key={u.id}>
                            {idx > 0 && <Divider />}
                            <ListItemButton onClick={() => setSelected(u)}>
                                <ListItemText
                                    primary={<Typography variant="body2" fontWeight={600}>{u.name}</Typography>}
                                    secondary={`${u.phone}${u.email ? ` · ${u.email}` : ""}`}
                                />
                            </ListItemButton>
                        </Box>
                    ))}
                </List>
            )}

            <Drawer anchor="right" open={selected !== null} onClose={() => setSelected(null)}>
                <Box sx={{ width: 340, p: 2.5 }}>
                    <Typography variant="h6" mb={0.5}>{selected?.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{selected?.phone}</Typography>
                    <Divider sx={{ my: 1.5 }} />
                    {selected && <PatientProfilePanel userId={selected.id} />}
                </Box>
            </Drawer>
        </Box>
    );
}
