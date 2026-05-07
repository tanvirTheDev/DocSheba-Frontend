/**
 * ConfirmDialog — reusable "Are you sure?" modal.
 *
 * Usage (imperative hook pattern):
 *   const confirm = useConfirm();
 *   const handleDelete = async () => {
 *     const ok = await confirm({ title: "Delete patient?", message: "This cannot be undone." });
 *     if (ok) deletePatient(id);
 *   };
 *
 * Usage (declarative prop drilling, simpler):
 *   <ConfirmDialog
 *     open={open}
 *     title="Delete?"
 *     message="This cannot be undone."
 *     onConfirm={() => deleteFn()}
 *     onCancel={() => setOpen(false)}
 *   />
 */

import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    type ButtonProps,
} from "@mui/material";

interface ConfirmDialogProps {
    open: boolean;
    title?: string;
    message?: string;
    /** Label for the confirm button */
    confirmLabel?: string;
    /** MUI color for the confirm button */
    confirmColor?: ButtonProps["color"];
    /** Label for the cancel button */
    cancelLabel?: string;
    onConfirm: () => void;
    onCancel: () => void;
    /** Shows a loading spinner on the confirm button */
    loading?: boolean;
}

export default function ConfirmDialog({
    open,
    title = "Are you sure?",
    message = "This action cannot be undone.",
    confirmLabel = "Confirm",
    confirmColor = "error",
    cancelLabel = "Cancel",
    onConfirm,
    onCancel,
    loading = false,
}: ConfirmDialogProps) {
    return (
        <Dialog
            open={open}
            onClose={onCancel}
            maxWidth="xs"
            fullWidth
            aria-labelledby="confirm-dialog-title"
            aria-describedby="confirm-dialog-description"
        >
            <DialogTitle id="confirm-dialog-title">{title}</DialogTitle>
            <DialogContent>
                <DialogContentText id="confirm-dialog-description">{message}</DialogContentText>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
                <Button onClick={onCancel} disabled={loading} variant="outlined" color="inherit">
                    {cancelLabel}
                </Button>
                <Button
                    onClick={onConfirm}
                    disabled={loading}
                    loading={loading}
                    variant="contained"
                    color={confirmColor}
                    autoFocus
                >
                    {confirmLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
