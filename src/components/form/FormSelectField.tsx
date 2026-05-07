/**
 * FormSelectField — MUI Select wired to React Hook Form.
 *
 * Usage:
 *   <FormSelectField
 *     name="status"
 *     label="Status"
 *     control={control}
 *     options={[
 *       { value: "ACTIVE", label: "Active" },
 *       { value: "INACTIVE", label: "Inactive" },
 *     ]}
 *   />
 */

import {
    Controller,
    type Control,
    type FieldValues,
    type Path,
} from "react-hook-form";
import {
    FormControl,
    FormHelperText,
    InputLabel,
    MenuItem,
    Select,
    type SelectProps,
} from "@mui/material";

export interface SelectOption {
    value: string | number;
    label: string;
    disabled?: boolean;
}

interface FormSelectFieldProps<T extends FieldValues>
    extends Omit<SelectProps, "name" | "value" | "onChange" | "label"> {
    name: Path<T>;
    control: Control<T>;
    label: string;
    options: SelectOption[];
    helperText?: string;
}

export default function FormSelectField<T extends FieldValues>({
    name,
    control,
    label,
    options,
    helperText,
    size = "small",
    fullWidth = true,
    ...rest
}: FormSelectFieldProps<T>) {
    const labelId = `${name}-label`;

    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <FormControl
                    fullWidth={fullWidth}
                    size={size}
                    error={Boolean(fieldState.error)}
                >
                    <InputLabel id={labelId}>{label}</InputLabel>
                    <Select
                        {...field}
                        {...rest}
                        labelId={labelId}
                        label={label}
                    >
                        {options.map((opt) => (
                            <MenuItem
                                key={opt.value}
                                value={opt.value}
                                disabled={opt.disabled}
                            >
                                {opt.label}
                            </MenuItem>
                        ))}
                    </Select>
                    {(fieldState.error?.message || helperText) && (
                        <FormHelperText>
                            {fieldState.error?.message ?? helperText}
                        </FormHelperText>
                    )}
                </FormControl>
            )}
        />
    );
}
