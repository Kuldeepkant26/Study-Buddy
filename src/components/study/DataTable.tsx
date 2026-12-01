import { cn } from "@/lib/cn";

/** Simple table from rows of strings; the first row is the header. */
export function DataTable({ rows, centered = false, className }: { rows: string[][]; centered?: boolean; className?: string }) {
  const [head, ...body] = rows;
  const cell = cn("border-b border-border px-3 py-2 align-top", centered ? "text-center tabular-nums" : "text-left");
  return (
    <div className={cn("overflow-x-auto rounded-lg border border-border", className)}>
      <table className="w-full border-collapse text-sm">
        <thead className="bg-muted">
          <tr>
            {head.map((h, i) => (
              <th key={i} className={cn(cell, "font-semibold whitespace-nowrap text-foreground")}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_tr:last-child_td]:border-b-0">
          {body.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} className={cn(cell, "text-foreground/85")}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
