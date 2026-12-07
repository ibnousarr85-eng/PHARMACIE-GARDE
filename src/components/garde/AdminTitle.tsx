export function AdminTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mb-6">
      <h1 className="text-[28px] font-extrabold tracking-tight text-foreground md:text-4xl">{title}</h1>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </header>
  );
}

export function Panel({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)] ${className}`}>
      {title && <h2 className="mb-3 text-lg font-bold text-foreground">{title}</h2>}
      {children}
    </section>
  );
}
