import React from 'react';

interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
}

interface GenericTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyField?: keyof T;
  className?: string;
  emptyMessage?: string;
}

interface SemanticTableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  children?: React.ReactNode;
}

type TableProps = SemanticTableProps | GenericTableProps<Record<string, any>>;

function isGenericTableProps(props: TableProps): props is GenericTableProps<Record<string, any>> {
  return 'columns' in props && 'data' in props;
}

// Generic data-driven table component
export function GenericTable<T extends Record<string, any>>({
  columns,
  data,
  keyField = 'id' as keyof T,
  className = '',
  emptyMessage = 'No data available',
}: GenericTableProps<T>) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="min-w-full divide-y divide-[var(--border)]">
        <thead className="bg-[var(--surface-muted)] dark:bg-[var(--surface-strong)]">
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)] ${column.className || ''}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface-strong)]">
          {data.length > 0 ? (
            data.map((row) => (
              <tr
                key={String(row[keyField])}
                className="hover:bg-[var(--surface-muted)] dark:hover:bg-[rgba(255,255,255,0.03)]"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={`whitespace-nowrap px-6 py-4 text-sm text-[var(--foreground)] ${column.className || ''}`}
                  >
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={columns.length}
                className="px-6 py-8 text-center text-sm text-[var(--muted-foreground)]"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

// Unified table component supporting both generic data-driven and semantic patterns.
export const Table = React.forwardRef<HTMLTableElement, TableProps>((props, ref) => {
  if (isGenericTableProps(props)) {
    return <GenericTable {...props} />;
  }

  const { className = '', ...tableProps } = props;

  return (
    <table
      ref={ref}
      className={`min-w-full divide-y divide-[var(--border)] ${className}`}
      {...tableProps}
    />
  );
});
Table.displayName = 'Table';

// Simple HTML table components
export const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className = '', ...props }, ref) => (
  <thead
    ref={ref}
    className={`bg-[var(--surface-muted)] dark:bg-[var(--surface-strong)] ${className}`}
    {...props}
  />
));
TableHeader.displayName = 'TableHeader';

export const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className = '', ...props }, ref) => (
  <tbody
    ref={ref}
    className={`divide-y divide-[var(--border)] bg-[var(--surface)] dark:bg-[var(--surface-strong)] ${className}`}
    {...props}
  />
));
TableBody.displayName = 'TableBody';

export const TableHead = React.forwardRef<
  HTMLTableCellElement,
  React.ThHTMLAttributes<HTMLTableCellElement>
>(({ className = '', ...props }, ref) => (
  <th
    ref={ref}
    className={`px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--muted-foreground)] ${className}`}
    {...props}
  />
));
TableHead.displayName = 'TableHead';

export const TableRow = React.forwardRef<
  HTMLTableRowElement,
  React.HTMLAttributes<HTMLTableRowElement>
>(({ className = '', ...props }, ref) => (
  <tr
    ref={ref}
    className={`hover:bg-[var(--surface-muted)] dark:hover:bg-[rgba(255,255,255,0.03)] ${className}`}
    {...props}
  />
));
TableRow.displayName = 'TableRow';

export const TableCell = React.forwardRef<
  HTMLTableCellElement,
  React.TdHTMLAttributes<HTMLTableCellElement>
>(({ className = '', ...props }, ref) => (
  <td
    ref={ref}
    className={`whitespace-nowrap px-6 py-4 text-sm text-[var(--foreground)] ${className}`}
    {...props}
  />
));
TableCell.displayName = 'TableCell';
