import { CheckCircle2, ArrowRight } from "lucide-react";

/** Editorial guidance only; statistics remain scoped to the owning page's data. */
export function AdminPageGuide({ title, description, steps }: { title: string; description: string; steps: [string, string, string] }) {
  return <section className="mb-5 rounded-2xl border border-primary/20 bg-secondary/40 p-5">
    <div className="flex items-start gap-3"><span className="rounded-xl bg-background p-2 text-primary"><CheckCircle2 className="h-5 w-5" /></span><div className="min-w-0"><h2 className="font-bold text-foreground">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{description}</p></div></div>
    <ol className="mt-4 grid gap-3 md:grid-cols-3">{steps.map((step, i) => <li key={step} className="flex items-start gap-2 rounded-xl border border-border bg-card p-3 text-sm"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-primary">{i + 1}</span><span className="min-w-0 flex-1">{step}</span>{i < 2 && <ArrowRight className="hidden h-4 w-4 shrink-0 text-muted-foreground lg:block" />}</li>)}</ol>
  </section>;
}