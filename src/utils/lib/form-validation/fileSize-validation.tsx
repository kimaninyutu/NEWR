import z from "zod";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const ACCEPTED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/jpg",
];

export const fileSchema = z
  .instanceof(File)
  .refine(
    (file) => file.size <= MAX_FILE_SIZE,
    "File size must be less than 25MB.",
  )
  .refine(
    (file) => ACCEPTED_FILE_TYPES.includes(file.type),
    "Only .pdf, .jpg, .jpeg, and .png formats are supported.",
  )
  .optional()
  .or(z.null());

// Invoice logo constraints per the invoicing API: jpg/jpeg/png/webp, max 2MB
const MAX_LOGO_SIZE = 2 * 1024 * 1024;
const ACCEPTED_LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Accepts either a newly picked File or an existing logo URL string (edit mode,
// carried over from the invoice being edited) — required-ness is enforced separately.
export const logoFileSchema = z
  .union([z.instanceof(File), z.string()])
  .nullable()
  .optional()
  .refine(
    (val) => !(val instanceof File) || val.size <= MAX_LOGO_SIZE,
    "Logo must be less than 2MB.",
  )
  .refine(
    (val) => !(val instanceof File) || ACCEPTED_LOGO_TYPES.includes(val.type),
    "Only .jpg, .jpeg, .png, and .webp formats are supported.",
  );
