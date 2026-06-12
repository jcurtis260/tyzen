const colours: Record<string, string> = {
  draft: "bg-surface-hover text-muted border border-border",
  sent: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20",
  accepted: "bg-success/10 text-success border border-success/20",
  rejected: "bg-danger/10 text-danger border border-danger/20",
  planning: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-500/20",
  invoiced: "bg-success/10 text-success border border-success/20",
  cancelled: "bg-danger/10 text-danger border border-danger/20",
  scheduled: "bg-primary/10 text-primary border border-primary/20",
  in_progress: "bg-warning/10 text-warning border border-warning/20",
  completed: "bg-success/10 text-success border border-success/20",
  planned: "bg-surface-hover text-muted border border-border",
};

const labels: Record<string, string> = {
  rejected: "Rejected",
  planning: "Planning",
  invoiced: "Invoiced",
  in_progress: "In progress",
};

export function Badge({ status }: { status: string }) {
  const style = colours[status] ?? colours.draft;
  const label = labels[status] ?? status.replace(/_/g, " ");
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${style}`}
    >
      {label}
    </span>
  );
}
