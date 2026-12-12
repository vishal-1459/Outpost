import type { SurfaceId } from "@/app/_data/landing";

function CanvasMock() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-xl border border-white/10 bg-card p-5 shadow-xl"
    >
      <div className="mb-4 flex items-center justify-between border-b border-white/8 pb-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          Canvas // Flow
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-primary">
          <span className="size-1.5 rounded-full bg-primary" />
          agent drawing
        </span>
      </div>

      <div className="relative rounded-lg border border-white/6 bg-background/70 bg-[radial-gradient(oklch(1_0_0/0.07)_1px,transparent_1px)] [background-size:16px_16px] p-5">
        <div className="grid grid-cols-3 items-center gap-3">
          <div className="rounded-lg border border-white/12 bg-card px-3 py-2.5">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-primary" />
              <span className="text-xs font-medium text-foreground">Client</span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-muted-foreground">Next.js app</p>
          </div>

          <div className="flex items-center justify-center">
            <div className="h-px w-full bg-primary/60" />
            <div className="-ml-1 size-2 rotate-45 border-t border-r border-primary/80" />
          </div>

          <div className="rounded-lg border border-primary/50 bg-card px-3 py-2.5 shadow-[0_0_24px_-8px_oklch(0.74_0.16_55/0.5)]">
            <div className="flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-primary" />
              <span className="text-xs font-medium text-foreground">API Route</span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-muted-foreground">Auth + sync</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-3 items-start gap-3">
          <div className="col-start-2 flex justify-center">
            <div className="h-6 w-px bg-primary/50" />
          </div>
          <div className="col-start-3 flex justify-center">
            <div className="h-6 w-px bg-white/15" />
          </div>

          <div className="col-start-2 rounded-lg border border-white/12 bg-card px-3 py-2.5">
            <p className="text-xs font-medium text-foreground">Agent</p>
            <p className="mt-1 font-mono text-[10px] text-muted-foreground">Shape tools</p>
          </div>

          <div className="col-start-3 rounded-lg border border-white/12 bg-card px-3 py-2.5">
            <p className="text-xs font-medium text-foreground">Postgres</p>
            <p className="mt-1 font-mono text-[10px] text-muted-foreground">Doc + Canvas</p>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1 font-mono text-[10px] font-medium text-primary-foreground shadow-sm">
            Agent · editing in place
          </span>
        </div>
      </div>
    </div>
  );
}

function DocsMock() {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-xl border border-white/10 bg-card p-5 shadow-xl"
    >
      <div className="mb-4 flex items-center justify-between border-b border-white/8 pb-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          Doc // Launch spec
        </span>
        <span className="font-mono text-[11px] text-muted-foreground">Yjs synced</span>
      </div>

      <div className="space-y-4 rounded-lg border border-white/6 bg-background/70 p-5">
        <div>
          <p className="text-sm font-semibold text-foreground">1. System Overview</p>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            Requests enter through Next.js App Router, persist workspace state in Postgres, and
            stream live canvas updates over shared rooms.
          </p>
        </div>

        <div className="rounded-md border border-primary/30 bg-primary/8 px-3.5 py-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-wider text-primary">
              Drafted from canvas
            </span>
            <span className="font-mono text-[10px] text-muted-foreground">3 models</span>
          </div>
          <p className="mt-1 text-xs text-foreground/85">
            Workspace owns one Doc and one Canvas with share-token access.
          </p>
        </div>

        <div className="space-y-2 pt-1 font-mono text-[11px] text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-3.5 items-center justify-center rounded border border-primary/60 bg-primary/15 text-[9px] text-primary">
              ✓
            </span>
            <span className="text-foreground/85">Define ERD &amp; auth boundaries</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex size-3.5 items-center justify-center rounded border border-white/20" />
            <span>Summarize rollout checklist for team</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function TeamBoardMock() {
  const columns = [
    {
      name: "Planning",
      count: 2,
      cards: [
        { title: "Q3 Launch Plan", tag: "Doc + Canvas", active: false },
        { title: "Billing Webhooks", tag: "ERD", active: false },
      ],
    },
    {
      name: "In progress",
      count: 2,
      cards: [
        { title: "SaaS Architecture", tag: "3 online", active: true },
        { title: "API Gateway", tag: "Spec", active: false },
      ],
    },
    {
      name: "In review",
      count: 1,
      cards: [{ title: "Onboarding Flow", tag: "Shared", active: false }],
    },
  ];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden rounded-xl border border-white/10 bg-card p-5 shadow-xl"
    >
      <div className="mb-4 flex items-center justify-between border-b border-white/8 pb-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
          Acme Studio // Workspaces
        </span>
        <div className="flex -space-x-1.5">
          <span className="inline-flex size-5 items-center justify-center rounded-full border border-card bg-primary text-[10px] font-semibold text-primary-foreground">
            A
          </span>
          <span className="inline-flex size-5 items-center justify-center rounded-full border border-card bg-secondary text-[10px] font-medium text-foreground">
            Y
          </span>
          <span className="inline-flex size-5 items-center justify-center rounded-full border border-card bg-muted text-[10px] font-medium text-foreground">
            S
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {columns.map((column) => (
          <div
            key={column.name}
            className="rounded-lg border border-white/6 bg-background/70 p-2.5"
          >
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-[11px] font-medium text-foreground">{column.name}</span>
              <span className="font-mono text-[10px] text-muted-foreground">{column.count}</span>
            </div>

            <div className="space-y-2">
              {column.cards.map((card) => (
                <div
                  key={card.title}
                  className={`relative rounded-md border p-2 ${
                    card.active
                      ? "border-primary/45 bg-card"
                      : "border-white/8 bg-card/80"
                  }`}
                >
                  <p className="text-[11px] font-medium leading-snug text-foreground">
                    {card.title}
                  </p>
                  <span className="mt-1.5 inline-block font-mono text-[9px] text-muted-foreground">
                    {card.tag}
                  </span>

                  {card.active && (
                    <span className="absolute -right-1 -bottom-2 rounded-full bg-emerald-400 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-zinc-950 shadow">
                      Alex
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SurfaceMock({ id }: { id: SurfaceId }) {
  switch (id) {
    case "canvas":
      return <CanvasMock />;
    case "docs":
      return <DocsMock />;
    case "board":
      return <TeamBoardMock />;
  }
}
