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
