import { OutstandingIcon } from "@/components/shared/icons";

export default function AgreementDocumentRow({
  onPreview,
  title = "Rolla Standard Agreement",
}: {
  onPreview?: () => void;
  title?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-md bg-(--color-secondary)/30 px-3 py-5 text-(--color-text-body)">
      <span className="flex items-center gap-3 body-sm-semibold text-(--color-text-body) [&_svg]:h-5 [&_svg]:w-4 [&_path]:stroke-current">
        <OutstandingIcon />
        {title}
      </span>
      <button
        type="button"
        onClick={onPreview}
        disabled={!onPreview}
        className="rounded-[3px] body-xs-medium text-[#363146] border border-[#000000] bg-[#EEEEF4] px-2 py-1 body-xs"
      >
        Preview
      </button>
    </div>
  );
}
