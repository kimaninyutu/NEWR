import type { ReactNode } from "react";
import { Table, type Column } from "./table";

interface ResponsiveListProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (item: T) => string;
  onRowClick?: (item: T) => void;
  renderMobileCard: (item: T) => ReactNode;
}

export function ResponsiveList<T>({
  data,
  columns,
  keyExtractor,
  onRowClick,
  renderMobileCard,
}: ResponsiveListProps<T>) {
  return (
    <div className="mt-8">
      <Table
        className="hidden md:block"
        data={data}
        columns={columns}
        keyExtractor={keyExtractor}
        onClick={onRowClick}
      />

      <div className="md:hidden divide-y divide-gray-100">
        {data.map((item) => (
          <div key={keyExtractor(item)}>{renderMobileCard(item)}</div>
        ))}
      </div>
    </div>
  );
}
