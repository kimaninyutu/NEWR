import type { RefinementCtx } from "zod";
import type { HireMetadata, MetadataOption } from "../types/hiring.types";

export function checkHireOption(
  options: MetadataOption[],
  value: string | undefined,
  path: string,
  ctx: RefinementCtx,
) {
  if (value && !options.some((option) => option.key === value))
    ctx.addIssue({
      code: "custom",
      path: [path],
      message: "Select an available option",
    });
}

export function checkHiringFile(
  value: unknown,
  metadata: HireMetadata,
  path: (string | number)[],
  ctx: RefinementCtx,
) {
  const file = value as
    | {
        size?: number;
        type?: string;
        size_bytes?: number;
        content_type?: string;
      }
    | undefined;
  if (!file) return;
  const size = file.size ?? file.size_bytes;
  const type = file.content_type ?? file.type;
  if (
    !metadata.uploads.accepted_mime_types.includes(type ?? "") ||
    !size ||
    size > metadata.uploads.max_size_bytes
  )
    ctx.addIssue({
      code: "custom",
      path,
      message: `Choose a supported file up to ${metadata.uploads.max_size_bytes / 1024 / 1024}MB`,
    });
}
