import type { ReactNode } from "react";

export default function ChoiceCard({
  title,
  description,
  icon,
  selected,
  onSelect,
}: {
  title: string;
  description: string;
  icon: ReactNode;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex min-h-[147px] w-full max-w-[252px] flex-col items-center justify-start gap-2 rounded-md border bg-(--color-surface-primary) p-3 text-left text-(--color-text-body) transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-focus) ${selected ? "border-(--color-text-active)" : "border-(--color-primary)"}`}
    >
      <span className="m-2 flex w-full justify-center text-(--color-text-active) [&_svg]:size-5 [&_path]:stroke-current [&_circle]:stroke-current">
        {icon}
      </span>
      <span className="mb-3 block w-full text-center body-sm-semibold text-(--color-text-body)">
        {title}
      </span>
      <span className="body-xs text-(--color-text-caption)">{description}</span>
    </button>
  );
}
