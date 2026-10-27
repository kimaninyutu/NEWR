import test from "node:test";
import assert from "node:assert/strict";
import { parseCsv } from "./bulk-csv.ts";

test("CSV handles BOM, CRLF, quoted commas, escaped quotes, and multiline cells", () => {
  assert.deepEqual(
    parseCsv(
      '\uFEFFFull Name,Email,Notes\r\n"Chen, Maya",maya@example.com,"First line\nSecond ""quoted"" line"\r\n',
    ),
    [
      ["Full Name", "Email", "Notes"],
      ["Chen, Maya", "maya@example.com", 'First line\nSecond "quoted" line'],
    ],
  );
});

test("CSV preserves missing values for the correction form and ignores blank rows", () => {
  assert.deepEqual(
    parseCsv("Full Name,Email,Phone\nMaya Chen,,+14035550147\n\n"),
    [
      ["Full Name", "Email", "Phone"],
      ["Maya Chen", "", "+14035550147"],
    ],
  );
});

test("CSV rejects malformed rows and incomplete quoted fields", () => {
  assert.throws(() => parseCsv("Name,Email\nMaya"), /same number of columns/);
  assert.throws(
    () => parseCsv('Name,Email\n"Maya,maya@example.com'),
    /unclosed quoted field/,
  );
  assert.throws(() => parseCsv("Name,Email\n"), /at least one contractor/);
});
