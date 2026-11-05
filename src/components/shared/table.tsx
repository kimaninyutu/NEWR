import { cn } from "@/utils/utils";
import { type ReactNode } from "react";

export interface Column<T> {
  header: ReactNode;
  accessor?: keyof T;
  render?: (item: T) => ReactNode;
  hideOnMobile?: boolean;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  onClick?: (item: T) => void;
  className?: string;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  onClick,
  className,
}: TableProps<T>) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="min-w-full text-center border-separate border-spacing-y-2">
        <thead>
          <tr className="text-[#363146] font-medium text-base bg-[#F8FAFC]">
            {columns.map((col, idx) => (
              <th
                key={idx}
                className={`text-sm px-6 py-4 font-medium ${
                  idx === 0 ? "rounded-l-lg" : ""
                } ${idx === columns.length - 1 ? "rounded-r-lg" : ""} ${
                  col.hideOnMobile ? "hidden md:table-cell" : ""
                }`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-sm ">
          {data.map((item, index) => (
            <tr
              onClick={onClick ? () => onClick(item) : undefined}
              key={keyExtractor(item)}
              className={`${onClick ? "cursor-pointer" : ""} ${
                index % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"
                } transition-colors text-[#363146] text-sm`}
            >
              {columns.map((col, idx) => (
                <td
                  key={idx}
                  className={`px-6 py-4  ${idx === 0 ? "rounded-l-lg" : ""} ${
                    idx === columns.length - 1 ? "rounded-r-lg " : ""
                  } ${col.hideOnMobile ? "hidden md:table-cell" : ""}`}>
                  {col.render
                    ? col.render(item)
                    : col.accessor
                      ? (item[col.accessor] as ReactNode)
                      : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
