/**
 * FormTextField — MUI TextField wired to React Hook Form.
 *
 * Usage:
 *   <FormTextField name="email" label="Email" control={control} type="email" />
 */

import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import { TextField, type TextFieldProps } from "@mui/material";

interface FormTextFieldProps<T extends FieldValues>
    extends Omit<TextFieldProps, "name" | "value" | "onChange" | "onBlur" | "error"> {
    name: Path<T>;
    control: Control<T>;
    label: string;
}

export default function FormTextField<T extends FieldValues>({
    name,
    control,
    label,
    helperText,
    ...rest
}: FormTextFieldProps<T>) {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <TextField
                    {...field}
                    {...rest}
                    label={label}
                    error={Boolean(fieldState.error)}
                    helperText={fieldState.error?.message ?? helperText}
                    fullWidth
                />
            )}
        />
    );
}
