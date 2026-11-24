import type { ReactNode } from "react";
import Button from "@/components/shared/form/button";
import { ResponsiveList } from "@/components/shared/responsive-list";
import type { Column } from "@/components/shared/table";

export function BillReadError({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div className="space-y-4 py-6 text-center">
      <p role="alert" className="body-sm text-(--color-text-error)">
        {error}
      </p>
      <Button size="SMALL" className="mx-auto" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
export function BillEmpty({
  title,
  description,
  imageUrl,
}: {
  title: string;
  description: string;
  imageUrl?: string;
}) {
  return (
    <div className="py-10 flex flex-col items-center">
      {imageUrl && (
        <img src={imageUrl} alt={`${title}`} className="w-24 h-fit" />
      )}
      <p className="body-sm-semibold text-(--color-text-caption)">{title}</p>
      <p className="mt-1 body-xs text-(--color-text-disabled)">{description}</p>
    </div>
  );
}

export function BillReadTable<T>({
  rows,
  columns,
  loading,
  error,
  onRetry,
  keyExtractor,
  emptyTitle,
  emptyDescription,
  renderMobileCard,
}: {
  rows: T[];
  columns: Column<T>[];
  loading: boolean;
  error?: string;
  onRetry: () => void;
  keyExtractor: (row: T) => string;
  emptyTitle: string;
  emptyDescription: string;
  renderMobileCard?: (row: T) => ReactNode;
}) {
  const fields = columns.filter(
    (column) => column.header || column.render || column.accessor,
  );
  if (loading)
    return (
      <div role="status" aria-busy="true">
        <span className="sr-only">Loading records</span>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full border-collapse text-center">
            <thead>
              <tr className="bg-[#F8FAFC]">
                {columns.map((column, index) => (
                  <th key={index} className="px-4 py-3 body-sm font-medium">
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 5 }, (_, row) => (
                <tr key={row} className={row % 2 ? "bg-[#F8FAFC]" : ""}>
                  {columns.map((_, index) => (
                    <td key={index} className="px-4 py-4">
                      <div className="mx-auto h-4 w-16 animate-pulse rounded bg-[#EEEEF4]" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="divide-y divide-gray-100 md:hidden">
          {[0, 1, 2].map((row) => (
            <div key={row} className="space-y-3 py-4">
              {fields.map((field, index) => (
                <div key={index} className="flex justify-between gap-4">
                  <span className="body-sm text-(--color-text-caption)">
                    {field.header || "Actions"}
                  </span>
                  <span className="h-3.5 w-24 animate-pulse rounded bg-[#EEEEF4]" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  if (error) return <BillReadError error={error} onRetry={onRetry} />;
  if (!rows.length)
    return (
      <BillEmpty
        title={emptyTitle}
        description={emptyDescription}
        imageUrl="/assets/notransaction.png"
      />
    );
  return (
    <div className="[&>div]:mt-0 [&_table]:border-spacing-y-0 [&_td]:px-4 [&_td]:py-4 [&_th]:px-4 [&_th]:py-3">
      <ResponsiveList
        data={rows}
        columns={columns}
        keyExtractor={keyExtractor}
        renderMobileCard={
          renderMobileCard ??
          ((row) => (
            <dl className="space-y-2.5 py-4">
              {fields.map((column, index) => (
                <div key={index} className="flex justify-between gap-4">
                  <dt className="body-sm text-(--color-text-caption)">
                    {column.header || "Actions"}
                  </dt>
                  <dd className="min-w-0 max-w-[65%] break-words text-right body-sm">
                    {column.render
                      ? column.render(row)
                      : column.accessor
                        ? (row[column.accessor] as ReactNode)
                        : null}
                  </dd>
                </div>
              ))}
            </dl>
          ))
        }
      />
    </div>
  );
}
