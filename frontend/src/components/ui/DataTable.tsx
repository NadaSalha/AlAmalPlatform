"use client";

import { cn } from "@/lib/cn";
import { Skeleton } from "./Feedback";

export interface Column<T> {
  key: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  /** Applied to <th>/<td>. */
  className?: string;
  align?: "start" | "end";
  /**
   * Mobile card role:
   * - "title": shown as the card heading
   * - "actions": shown at the bottom of the card
   * - "hidden": omitted on mobile
   * - default: label/value row
   */
  mobile?: "title" | "actions" | "hidden";
}

/**
 * Data table that stays usable on every screen:
 * a semantic <table> from `md` up, a stacked list of cards below it.
 */
export function DataTable<T>({
  columns,
  rows,
  getRowKey,
  caption,
  loading = false,
  skeletonRows = 4,
  empty,
  className,
}: {
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string | number;
  /** Accessible table caption (visually hidden). */
  caption: string;
  loading?: boolean;
  skeletonRows?: number;
  /** Rendered when there are no rows and not loading. */
  empty?: React.ReactNode;
  className?: string;
}) {
  const isEmpty = !loading && rows.length === 0;
  const titleCol = columns.find((c) => c.mobile === "title");
  const actionCol = columns.find((c) => c.mobile === "actions");
  const bodyCols = columns.filter((c) => !c.mobile);

  return (
    <div className={cn("overflow-hidden rounded-lg border border-line bg-white shadow-xs", className)}>
      {/* Desktop / tablet */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line bg-canvas">
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-xs font-semibold text-ink-muted",
                    c.align === "end" ? "text-end" : "text-start",
                    c.className
                  )}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: skeletonRows }).map((_, i) => (
                  <tr key={`s${i}`} className="border-b border-line last:border-0">
                    {columns.map((c) => (
                      <td key={c.key} className="px-4 py-4">
                        <Skeleton className="h-4 w-3/4 max-w-40" />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.map((row) => (
                  <tr
                    key={getRowKey(row)}
                    className="border-b border-line transition-colors last:border-0 hover:bg-canvas/70"
                  >
                    {columns.map((c) => (
                      <td
                        key={c.key}
                        className={cn(
                          "px-4 py-3.5 align-middle text-ink",
                          c.align === "end" ? "text-end" : "text-start",
                          c.className
                        )}
                      >
                        {c.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
        {isEmpty && empty}
      </div>

      {/* Mobile */}
      <ul className="divide-y divide-line md:hidden" aria-label={caption}>
        {loading
          ? Array.from({ length: Math.min(skeletonRows, 3) }).map((_, i) => (
              <li key={`ms${i}`} className="space-y-2.5 p-4">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-2/3" />
              </li>
            ))
          : rows.map((row) => (
              <li key={getRowKey(row)} className="p-4">
                {titleCol && <div className="mb-3 font-semibold text-navy-900">{titleCol.cell(row)}</div>}
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                  {bodyCols.map((c) => (
                    <div key={c.key} className="min-w-0">
                      <dt className="text-xs text-ink-muted">{c.header}</dt>
                      <dd className="mt-0.5 break-words text-ink">{c.cell(row)}</dd>
                    </div>
                  ))}
                </dl>
                {actionCol && <div className="mt-3.5 flex flex-wrap gap-2">{actionCol.cell(row)}</div>}
              </li>
            ))}
      </ul>
      {isEmpty && <div className="md:hidden">{empty}</div>}
    </div>
  );
}
