/** Read CSV without losing commas, newlines, or escaped quotes in quoted cells. */
export function parseCsv(source: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const text = source.replace(/^\uFEFF/, "");
  const finishRow = () => {
    row.push(cell.trim());
    if (row.some(Boolean)) rows.push(row);
    row = [];
    cell = "";
  };
  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        cell += '"';
        index++;
      } else if (quoted || !cell.trim()) {
        quoted = !quoted;
      } else throw new Error("Invalid quote in CSV file.");
    } else if (!quoted && character === ",") {
      row.push(cell.trim());
      cell = "";
    } else if (!quoted && (character === "\n" || character === "\r")) {
      finishRow();
      if (character === "\r" && text[index + 1] === "\n") index++;
    } else cell += character;
  }
  if (quoted)
    throw new Error("The CSV file contains an unclosed quoted field.");
  finishRow();
  if (rows.length < 2)
    throw new Error("Add at least one contractor to the CSV file.");
  const width = rows[0].length;
  if (rows.slice(1).some((row) => row.length !== width))
    throw new Error(
      "Every CSV row must have the same number of columns as the header.",
    );
  return rows;
}
