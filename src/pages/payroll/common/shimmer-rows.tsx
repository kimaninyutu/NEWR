import { ShimmerBar } from "./shimmer";

interface ShimmerRowsProps {
  rows: number;
  columns: number;
}

/** Placeholder table rows while a payroll table reads its data. */
export const ShimmerRows = ({ rows, columns }: ShimmerRowsProps) =>
  Array.from({ length: rows }, (_, row) => (
    <tr key={row} className={row % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"}>
      {Array.from({ length: columns }, (_, column) => (
        <td key={column} className="px-3 py-4">
          <ShimmerBar className="h-4 w-20" />
        </td>
      ))}
    </tr>
  ));
