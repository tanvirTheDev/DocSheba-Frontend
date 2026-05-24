/**
 * Generic card for any template row.
 * Header = templateName + shared chip + edit/delete. Body = caller-supplied.
 */

import { type ReactNode } from "react";
import {
    Box,
    Card,
    CardContent,
    Chip,
    IconButton,
    Stack,
    Tooltip,
    Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import ShareIcon from "@mui/icons-material/Share";

interface Props {
    templateName: string;
    isShared: boolean;
    isOwn: boolean;
    onEdit?: () => void;
    onDelete?: () => void;
    children?: ReactNode;
}

export default function TemplateCard({
    templateName,
    isShared,
    isOwn,
    onEdit,
    onDelete,
    children,
}: Props) {
    return (
        <Card variant="outlined">
            <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                <Stack direction="row" alignItems="center" spacing={1} mb={children ? 1 : 0}>
                    <Typography variant="subtitle2" fontWeight={700} flexGrow={1}>
                        {templateName}
                    </Typography>
                    {isShared && (
                        <Tooltip title={isOwn ? "You are sharing this" : "Shared by another doctor"}>
                            <Chip
                                size="small"
                                icon={<ShareIcon fontSize="small" />}
                                label="Shared"
                                color="info"
                                variant="outlined"
                            />
                        </Tooltip>
                    )}
                    {!isOwn && (
                        <Chip size="small" label="Read-only" variant="outlined" />
                    )}
                    {isOwn && onEdit && (
                        <Tooltip title="Edit">
                            <IconButton size="small" onClick={onEdit}>
                                <EditIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                    {isOwn && onDelete && (
                        <Tooltip title="Delete">
                            <IconButton size="small" color="error" onClick={onDelete}>
                                <DeleteIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    )}
                </Stack>
                {children && <Box>{children}</Box>}
            </CardContent>
        </Card>
    );
}
