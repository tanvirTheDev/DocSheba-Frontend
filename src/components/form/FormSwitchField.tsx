/**
 * FormSwitchField — MUI Switch + FormControlLabel wired to React Hook Form.
 *
 * Usage:
 *   <FormSwitchField name="isActive" label="Active" control={control} />
 */

import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import {
    FormControl,
    FormControlLabel,
    FormHelperText,
    Switch,
    type SwitchProps,
} from "@mui/material";

interface FormSwitchFieldProps<T extends FieldValues>
    extends Omit<SwitchProps, "name" | "checked" | "onChange"> {
    name: Path<T>;
    control: Control<T>;
    label: string;
    helperText?: string;
}

export default function FormSwitchField<T extends FieldValues>({
    name,
    control,
    label,
    helperText,
    ...rest
}: FormSwitchFieldProps<T>) {
    return (
        <Controller
            name={name}
            control={control}
            render={({ field, fieldState }) => (
                <FormControl error={Boolean(fieldState.error)}>
                    <FormControlLabel
                        label={label}
                        control={
                            <Switch
                                {...rest}
                                checked={Boolean(field.value)}
                                onChange={(e) => field.onChange(e.target.checked)}
                                onBlur={field.onBlur}
                                name={field.name}
                                inputRef={field.ref}
                            />
                        }
                    />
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
