import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";

export function DataTable({
  children,
  empty,
}: {
  children: ReactNode;
  empty?: ReactNode;
}) {
  return (
    <Card padding="none" className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">{children}</table>
      </div>
      {empty}
    </Card>
  );
}

export function DataTableHead({ children }: { children: ReactNode }) {
  return (
    <thead className="border-b border-border bg-surface-hover">
      <tr>{children}</tr>
    </thead>
  );
}

export function DataTableTh({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <th
      className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted ${className}`}
    >
      {children}
    </th>
  );
}

export function DataTableBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-border">{children}</tbody>;
}

export function DataTableRow({
  children,
  href,
}: {
  children: ReactNode;
  href?: string;
}) {
  const className = "transition hover:bg-surface-hover";
  if (href) {
    return (
      <tr className={className}>
        {children}
      </tr>
    );
  }
  return <tr className={className}>{children}</tr>;
}

export function DataTableTd({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <td className={`px-4 py-3.5 text-foreground ${className}`}>{children}</td>;
}

export function DataTableEmpty({ children }: { children: ReactNode }) {
  return <p className="px-4 py-10 text-center text-sm text-muted">{children}</p>;
}

export function TableLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} className="font-medium text-primary hover:underline">
      {children}
    </a>
  );
}
