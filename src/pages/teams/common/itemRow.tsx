import Input from "@/components/shared/form/input";
import type { EmployeeCompanyFullType } from "@/utils/lib/form-validation/employee-company-validation";
import { useFormContext } from "react-hook-form";

export const ItemRow = ({
    index,
    namePrefix,
    onRemove,
    placeholder = "Name",
    hasAmount = true,
}: {
    index: number;
    namePrefix: string;
    onRemove: () => void;
    placeholder?: string;
    hasAmount?: boolean;
}) => {
    const { register } = useFormContext<EmployeeCompanyFullType>();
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
