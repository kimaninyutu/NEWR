import Input from "@/components/shared/form/input";
import Select from "@/components/shared/form/select";
import { ALLOWANCE_FREQUENCIES } from "@/utils/lib/form-validation/employee-company-validation";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import { Controller, useFormContext } from "react-hook-form";

export const ItemRow = ({
    index,
    namePrefix,
    onRemove,
    placeholder = "Name",
    hasAmount = true,
    hasFrequency = false,
}: {
    index: number;
    namePrefix: string;
    onRemove: () => void;
    placeholder?: string;
    hasAmount?: boolean;
    hasFrequency?: boolean;
}) => {
    const { register, control } = useFormContext<EmployeeCompanyFullType>();
    return (
        <div className="flex items-center gap-3 mt-2">
            <Input
                placeholder={placeholder}
                optional
                {...register(`${namePrefix}.${index}.name` as never)}
            />
            {hasAmount && (
                <Input
                    placeholder="Amount"
                    optional
                    {...register(`${namePrefix}.${index}.amount` as never)}
                />
            )}
            {hasFrequency && (
                <Controller
                    name={`${namePrefix}.${index}.frequency` as never}
                    control={control}
                    render={({ field }) => (
                        <Select
                            name={`${namePrefix}.${index}.frequency`}
                            options={ALLOWANCE_FREQUENCIES}
                            placeholder="Frequency"
                            value={field.value as string}
                            onChange={field.onChange}
                        />
                    )}
                />
            )}
            <button
                type="button"
                onClick={onRemove}
                className="text-[#F04C4C] text-xs font-medium shrink-0 hover:opacity-80 cursor-pointer"
            >
                Remove
            </button>
        </div>
    );
};
