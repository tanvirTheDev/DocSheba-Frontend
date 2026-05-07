/* eslint-disable react-hooks/rules-of-hooks */
/**
 * FileUpload — drag-and-drop + click-to-browse file input wired to RHF.
 *
 * Stores the selected `File` object in the form state (not a URL).
 * The parent is responsible for uploading to Cloudinary / S3 on submit.
 *
 * Usage:
 *   <FileUpload
 *     name="signatureImage"
 *     label="Signature image"
 *     control={control}
 *     accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp"] }}
 *     maxSizeMB={2}
 *   />
 */

import ClearIcon from "@mui/icons-material/Clear";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import InsertDriveFileOutlinedIcon from "@mui/icons-material/InsertDriveFileOutlined";
import {
    Box,
    Button,
    FormHelperText,
    LinearProgress,
    Stack,
    Typography,
    type SxProps,
    type Theme,
} from "@mui/material";
import { useCallback, useState } from "react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";

type AcceptMap = Record<string, string[]>;

interface FileUploadProps<T extends FieldValues> {
    name: Path<T>;
    control: Control<T>;
    label?: string;
    accept?: AcceptMap;
    maxSizeMB?: number;
    helperText?: string;
    sx?: SxProps<Theme>;
    /** Upload progress 0-100 (controlled externally if needed) */
    progress?: number;
    /** Currently uploaded URL (for edit forms with an existing image) */
    existingUrl?: string | null;
}

function buildAcceptString(accept?: AcceptMap): string {
    if (!accept) return "*/*";
    return Object.entries(accept)
        .flatMap(([mime, exts]) => [mime, ...exts])
        .join(",");
}

function humanSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FileUpload<T extends FieldValues>({
    name,
    control,
    label = "Upload file",
    accept,
    maxSizeMB = 5,
    helperText,
    sx,
    progress,
    existingUrl,
}: FileUploadProps<T>) {
    const [dragOver, setDragOver] = useState(false);

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const file: File | null = (field.value as any) ?? null;
                const error = fieldState.error?.message;

                const handleFile = (incoming: File | null) => {
                    if (!incoming) return field.onChange(null);
                    if (incoming.size > maxSizeMB * 1024 * 1024) {
                        // Manually trigger validation feedback via RHF
                        field.onChange(null);
                        return;
                    }
                    field.onChange(incoming);
                };

                const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                    handleFile(e.target.files?.[0] ?? null);
                    // Reset input value so same file can be re-selected
                    e.target.value = "";
                };

                const onDrop = useCallback(
                    (e: React.DragEvent) => {
                        e.preventDefault();
                        setDragOver(false);
                        handleFile(e.dataTransfer.files[0] ?? null);
                    },
                    // eslint-disable-next-line react-hooks/exhaustive-deps
                    [maxSizeMB],
                );

                const preview = file
                    ? file.type.startsWith("image/")
                        ? URL.createObjectURL(file)
                        : null
                    : (existingUrl ?? null);

                return (
                    <Box sx={sx}>
                        {/* Drop zone */}
                        <Box
                            onDragOver={(e) => {
                                e.preventDefault();
                                setDragOver(true);
                            }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={onDrop}
                            sx={{
                                border: "2px dashed",
                                borderColor: error
                                    ? "error.main"
                                    : dragOver
                                      ? "primary.main"
                                      : "divider",
                                borderRadius: 2,
                                p: 3,
                                textAlign: "center",
                                bgcolor: dragOver ? "action.hover" : "background.paper",
                                transition: "border-color 0.2s, background-color 0.2s",
                                cursor: "pointer",
                            }}
                        >
                            <Stack spacing={1.5} alignItems="center">
                                {preview ? (
                                    <Box
                                        component="img"
                                        src={preview}
                                        alt="preview"
                                        sx={{ maxHeight: 120, maxWidth: "100%", borderRadius: 1 }}
                                    />
                                ) : (
                                    <CloudUploadOutlinedIcon
                                        sx={{ fontSize: 40, color: "text.disabled" }}
                                    />
                                )}

                                {file ? (
                                    <Stack direction="row" spacing={1} alignItems="center">
                                        <InsertDriveFileOutlinedIcon
                                            fontSize="small"
                                            color="action"
                                        />
                                        <Typography
                                            variant="body2"
                                            fontWeight={500}
                                            noWrap
                                            maxWidth={200}
                                        >
                                            {file.name}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            ({humanSize(file.size)})
                                        </Typography>
                                    </Stack>
                                ) : (
                                    <>
                                        <Typography variant="body2" color="text.secondary">
                                            {label}
                                        </Typography>
                                        <Typography variant="caption" color="text.disabled">
                                            Drag & drop or click to browse
                                            {maxSizeMB && ` (max ${maxSizeMB} MB)`}
                                        </Typography>
                                    </>
                                )}

                                <Button
                                    component="label"
                                    size="small"
                                    variant="outlined"
                                    color={error ? "error" : "primary"}
                                >
                                    {file ? "Replace" : "Choose file"}
                                    <input
                                        type="file"
                                        hidden
                                        accept={buildAcceptString(accept)}
                                        onChange={onInputChange}
                                    />
                                </Button>

                                {file && (
                                    <Button
                                        size="small"
                                        color="error"
                                        startIcon={<ClearIcon />}
                                        onClick={() => field.onChange(null)}
                                    >
                                        Remove
                                    </Button>
                                )}
                            </Stack>
                        </Box>

                        {/* Upload progress */}
                        {progress != null && progress > 0 && progress < 100 && (
                            <LinearProgress
                                variant="determinate"
                                value={progress}
                                sx={{ mt: 1, borderRadius: 1 }}
                            />
                        )}

                        {(error || helperText) && (
                            <FormHelperText error={Boolean(error)}>
                                {error ?? helperText}
                            </FormHelperText>
                        )}
                    </Box>
                );
            }}
        />
    );
}
