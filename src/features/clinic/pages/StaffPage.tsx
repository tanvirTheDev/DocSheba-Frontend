/**
 * StaffPage — clinic staff (doctors + assistants).
 * Status changes, deactivate, link assistant → doctor.
 */

import { useState } from "react";
import {
    Alert,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    InputAdornment,
    MenuItem,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tabs,
    TextField,
    Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import LinkIcon from "@mui/icons-material/Link";
import { useSnackbar } from "notistack";
import PageHeader from "@/components/PageHeader";
import StatusChip from "@/components/StatusChip";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useApiError } from "@/hooks/useApiError";
import { useUsers, useUserMutations } from "../hooks/useClinic";
import { ACCOUNT_STATUSES } from "@/types/role";
import { formatDate } from "@/lib/format";
import type { AdminUser } from "@/types/api";
import type { Role, AccountStatus } from "@/types/role";

export default function StaffPage() {
    const { enqueueSnackbar } = useSnackbar();
    const { notify } = useApiError();
    const [role, setRole] = useState<Role>("DOCTOR");
    const [search, setSearch] = useState("");

    const { data, isLoading, isError } = useUsers({ role, search: search || undefined, limit: 50 });
    const { changeStatus, deactivate, assignAssistant } = useUserMutations();

    const [statusUser, setStatusUser] = useState<AdminUser | null>(null);
    const [newStatus, setNewStatus] = useState<AccountStatus>("ACTIVE");
    const [confirmId, setConfirmId] = useState<string | null>(null);
    const [linkUser, setLinkUser] = useState<AdminUser | null>(null);
    const [doctorId, setDoctorId] = useState("");

    // Doctor list for the assistant-link picker
    const { data: doctorsData } = useUsers({ role: "DOCTOR", limit: 100 });

    const openStatus = (u: AdminUser) => { setStatusUser(u); setNewStatus(u.status); };

    const handleStatus = async () => {
        if (!statusUser) return;
        try {
            await changeStatus.mutateAsync({ id: statusUser.id, status: newStatus });
            enqueueSnackbar("Status updated.", { variant: "success" });
            setStatusUser(null);
        } catch (err) { notify(err); }
    };

    const handleDeactivate = async () => {
        if (!confirmId) return;
        try {
            await deactivate.mutateAsync(confirmId);
            enqueueSnackbar("User deactivated.", { variant: "success" });
            setConfirmId(null);
        } catch (err) { notify(err); }
    };

    const handleLink = async () => {
        if (!linkUser || !doctorId) return;
        try {
            await assignAssistant.mutateAsync({ doctorId, assistantId: linkUser.id });
            enqueueSnackbar("Assistant linked to doctor.", { variant: "success" });
            setLinkUser(null);
            setDoctorId("");
        } catch (err) { notify(err); }
    };

    return (
        <Box>
            <PageHeader title="Staff" breadcrumbs={[{ label: "Clinic", to: "/clinic" }, { label: "Staff" }]} />

            <Box sx={{ borderBottom: 1, borderColor: "divider", mb: 2 }}>
                <Tabs value={role} onChange={(_, v: Role) => setRole(v)}>
                    <Tab label="Doctors" value="DOCTOR" />
                    <Tab label="Assistants" value="DOCTOR_ASSISTANT" />
                </Tabs>
            </Box>

            <TextField
                size="small"
                placeholder="Search name / phone / email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
                sx={{ mb: 2, width: 320 }}
            />

            {isLoading && <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>}
            {isError && <Alert severity="error">Failed to load staff.</Alert>}

            {data && (
                <TableContainer sx={{ border: "1px solid", borderColor: "divider", borderRadius: 1 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow>
                                <TableCell>Name</TableCell>
                                <TableCell>Contact</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Joined</TableCell>
                                <TableCell align="right">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {data.users.length === 0 && (
                                <TableRow><TableCell colSpan={5} align="center"><Typography color="text.secondary" py={2}>No staff found.</Typography></TableCell></TableRow>
                            )}
                            {data.users.map((u) => (
                                <TableRow key={u.id} hover>
                                    <TableCell><Typography variant="body2" fontWeight={600}>{u.name}</Typography></TableCell>
                                    <TableCell>
                                        <Typography variant="body2">{u.phone}</Typography>
                                        {u.email && <Typography variant="caption" color="text.secondary">{u.email}</Typography>}
                                    </TableCell>
                                    <TableCell><StatusChip value={u.status} /></TableCell>
                                    <TableCell><Typography variant="caption">{formatDate(u.createdAt)}</Typography></TableCell>
                                    <TableCell align="right">
                                        {role === "DOCTOR_ASSISTANT" && (
                                            <Button size="small" startIcon={<LinkIcon />} onClick={() => { setLinkUser(u); setDoctorId(""); }}>Link</Button>
                                        )}
                                        <Button size="small" onClick={() => openStatus(u)}>Status</Button>
                                        <Button size="small" color="error" onClick={() => setConfirmId(u.id)} disabled={u.status === "INACTIVE"}>Deactivate</Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Status change dialog */}
            <Dialog open={statusUser !== null} onClose={() => setStatusUser(null)} maxWidth="xs" fullWidth>
                <DialogTitle>Change status — {statusUser?.name}</DialogTitle>
                <DialogContent>
                    <TextField select label="Status" size="small" fullWidth value={newStatus} onChange={(e) => setNewStatus(e.target.value as AccountStatus)} sx={{ mt: 0.5 }}>
                        {ACCOUNT_STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
                    </TextField>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setStatusUser(null)}>Cancel</Button>
                    <Button variant="contained" onClick={handleStatus} loading={changeStatus.isPending}>Save</Button>
                </DialogActions>
            </Dialog>

            {/* Link assistant → doctor */}
            <Dialog open={linkUser !== null} onClose={() => setLinkUser(null)} maxWidth="xs" fullWidth>
                <DialogTitle>Link assistant to doctor</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" color="text.secondary" mb={1.5}>
                        Assign <strong>{linkUser?.name}</strong> to a doctor.
                    </Typography>
                    <TextField select label="Doctor" size="small" fullWidth value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
                        {doctorsData?.users.map((d) => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
                    </TextField>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setLinkUser(null)}>Cancel</Button>
                    <Button variant="contained" onClick={handleLink} disabled={!doctorId} loading={assignAssistant.isPending}>Link</Button>
                </DialogActions>
            </Dialog>

            <ConfirmDialog
                open={confirmId !== null}
                title="Deactivate user"
                message="This sets the account to INACTIVE. They will not be able to log in."
                confirmLabel="Deactivate"
                confirmColor="error"
                loading={deactivate.isPending}
                onConfirm={handleDeactivate}
                onCancel={() => setConfirmId(null)}
            />
        </Box>
    );
}
