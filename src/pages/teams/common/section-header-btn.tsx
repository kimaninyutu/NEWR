export const SectionHeaderBtn = ({
    title,
    subtitle,
    onAdd,
    addLabel,
}: {
    title: string;
    subtitle?: string;
    onAdd?: () => void;
    addLabel?: string;
}) => (
    <div>
        <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-[#363146]">{title}</p>
            {onAdd && (
                <button
                    type="button"
                    onClick={onAdd}
                    className="text-xs font-semibold text-[#363146] bg-[#EEEEF4] hover:bg-[#E2E2EA] px-3 py-1.5 rounded transition-colors cursor-pointer"
                >
                    {addLabel ?? "Add"}
                </button>
            )}
        </div>
        {subtitle && (
            <p className="text-xs text-[#8B83A4] mt-0.5">{subtitle}</p>
        )}
    </div>
);