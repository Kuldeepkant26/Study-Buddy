import type { ReactNode } from "react";
import { Card } from "@/components/ui";

/** Settings row: title + description on the left (top on phones), the controls in a card on the right. */
export function SettingsSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="grid gap-4 border-t border-border pt-8 first:border-t-0 first:pt-0 md:grid-cols-3 md:gap-8">
      <div className="space-y-1">
        <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <Card className="space-y-6 p-5 sm:p-6 md:col-span-2">{children}</Card>
    </section>
  );
}
