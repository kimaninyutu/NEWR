// Today's date (or `value`) as YYYY-MM-DD in the user's time zone, for date
// inputs and API dates. toISOString() is UTC and can be a day ahead in the
// evening in the Americas.
export function localDate(value = new Date()) {
  const pad = (part: number) => String(part).padStart(2, "0");
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`;
}
