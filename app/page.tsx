import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, FileText, Kanban, Workflow, type LucideIcon } from "lucide-react";
import { SurfaceMock } from "@/app/_components/SurfaceMocks";
import { LANDING_COPY, type SurfaceId } from "@/app/_data/landing";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PricingTable } from "@clerk/nextjs";

const SURFACE_ICONS: Record<SurfaceId, LucideIcon> = {
  canvas: Workflow,
  docs: FileText,
  board: Kanban,
};

 const PRICING_TAB = "rounded-full px-5 py-1.5 data-active:bg-primary data-active:text-primary-foreground dark:data-active:bg-primary dark:data-active:text-primary-foreground";

export default function Home() {
  const { hero, audience, features, howItWorks, pricing, closingCta, footer } = LANDING_COPY;

  return (
    <main className="flex flex-1 flex-col">
      {/* Hero + Product video */}
      <section className="topo-bg relative overflow-x-clip px-6 pt-16 pb-20 md:px-10 md:pt-24 md:pb-28">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-primary/25 bg-background/70 px-3.5 py-1 font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground backdrop-blur-sm">
            <span
              className="size-2 rotate-45 bg-primary shadow-[0_0_10px_oklch(0.74_0.16_55/0.8)]"
              aria-hidden="true"
            />
            <span>{hero.eyebrow}</span>
          </div>

          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl lg:leading-[1.05]">
            {hero.headline.prefix}
            <span className="text-primary">{hero.headline.highlight}</span>
            {hero.headline.suffix}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
            {hero.subtitle}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Button asChild size="lg" className="h-11 px-6 text-sm font-medium">
              <Link href={hero.primaryCta.href}>
                {hero.primaryCta.label}
                <ArrowRight className="size-4" />
              </Link>
            </Button>

            <Button asChild variant="outline" size="lg" className="h-11 px-6 text-sm font-medium">
              <Link href={hero.secondaryCta.href}>{hero.secondaryCta.label}</Link>
            </Button>
          </div>
        </div>

        <div className="mx-auto mt-20 max-w-6xl md:mt-28">
          <div className="scroll-tilt survey-frame">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-card shadow-[0_30px_90px_-20px_oklch(0_0_0/0.85)]">
              <video
                className="block aspect-video w-full object-cover"
                autoPlay
                muted
                loop
                playsInline
                poster={hero.video.poster}
                aria-label={hero.video.ariaLabel}
              >
                <source src={hero.video.webm} type="video/webm" />
                <source src={hero.video.mp4} type="video/mp4" />
              </video>
            </div>
          </div>
        </div>
      </section>

      {/* Audience strip */}
      <section className="border-y border-border/60 bg-card/30 px-6 py-6 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {audience.label}
          </span>
          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-foreground/85">
            {audience.items.map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <span className="size-1.5 rotate-45 bg-primary/80" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Features: alternating rows for Canvas, Docs, Team board */}
      <section id="product" className="scroll-mt-24 px-6 py-24 md:px-10 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-primary">
              <span className="size-1.5 rotate-45 bg-primary" aria-hidden="true" />
              <span>{features.eyebrow}</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {features.heading}
            </h2>
          </div>

          <div className="mt-16 space-y-20 md:space-y-24">
            {features.surfaces.map((surface, index) => {
              const Icon = SURFACE_ICONS[surface.id];
              const isReversed = index % 2 === 1;

              return (
                <div key={surface.id}>
                  <div className="grid items-center gap-10 md:grid-cols-12 md:gap-12">
                    <div
                      className={`md:col-span-5 ${
                        isReversed ? "md:order-2" : "md:order-1"
                      }`}
                    >
                      <div className="mb-4 inline-flex size-10 items-center justify-center rounded-lg border border-primary/25 bg-primary/10 text-primary">
                        <Icon className="size-5" />
                      </div>

                      <h3 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                        {surface.title}
                      </h3>

                      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                        {surface.description}
                      </p>

                      <ul className="mt-6 space-y-2.5 text-sm text-foreground/90">
                        {surface.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className={`md:col-span-7 ${
                        isReversed ? "md:order-1" : "md:order-2"
                      }`}
                    >
                      <SurfaceMock id={surface.id} />
                    </div>
                  </div>

                  {index < features.surfaces.length - 1 && (
                    <Separator className="mt-20 opacity-45 md:mt-24" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Separator className="opacity-60" />

      {/* How it works: 3 waypoints connected along a route */}
      <section id="how-it-works" className="scroll-mt-24 px-6 py-24 md:px-10 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <div className="mb-3 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-primary">
              <span className="size-1.5 rotate-45 bg-primary" aria-hidden="true" />
              <span>{howItWorks.eyebrow}</span>
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              {howItWorks.heading}
            </h2>
          </div>

          <div className="relative mt-16">
            {/* Desktop horizontal route line connecting waypoint 01 -> 02 -> 03 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[16.6667%] top-5 hidden border-t border-dashed border-primary/45 md:block"
            />

            <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
              {howItWorks.steps.map((item, index) => (
                <li
                  key={item.step}
                  className="relative flex flex-col items-start md:items-center md:text-center"
                >
                  {/* Mobile vertical connector to next waypoint */}
                  {index < howItWorks.steps.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-11 bottom-[-2.5rem] left-5 border-l border-dashed border-primary/40 md:hidden"
                    />
                  )}

                  {/* Waypoint marker */}
                  <div className="relative z-10 flex items-center gap-3 md:flex-col md:gap-2">
                    <div className="flex size-10 items-center justify-center rounded-full border border-primary/50 bg-background shadow-[0_0_24px_-4px_oklch(0.74_0.16_55/0.55)]">
                      <span className="size-2.5 rotate-45 bg-primary" aria-hidden="true" />
                    </div>
                    <span className="font-mono text-[11px] tracking-[0.16em] text-primary">
                      {item.waypoint}
                    </span>
                  </div>

                  {/* Step card */}
                  <div className="mt-4 w-full flex-1 rounded-xl border border-border bg-card/55 p-6 text-left">
                    <div className="mb-2 font-mono text-xs text-muted-foreground">{item.step}</div>
                    <h3 className="text-xl font-semibold tracking-tight text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Separator className="opacity-60" />

      {/* Pricing placeholder */}
      <section id="pricing" className="scroll-mt-24 px-6 py-24 md:px-10 md:py-28">

              <Tabs defaultValue="User" className="mx-auto  max-w-5xl items-center gap-10">
                    <TabsList className="h-auto rounded-full border-white/10 bg-white/20 p-1">
                      <TabsTrigger className={PRICING_TAB} value="user">Personal</TabsTrigger>
                      <TabsTrigger className ={PRICING_TAB}   value="organisation">Teams</TabsTrigger>
                    </TabsList>
                    <TabsContent value="user" className="w-full"><PricingTable for="user"></PricingTable></TabsContent>
                    <TabsContent value="organisation" className="w-full"><PricingTable for="organization" /></TabsContent>
                  </Tabs>
        
          
          

         
         
              
                
            
         
       
      </section>

      {/* Closing CTA on topo-bg with mascot */}
      <section className="topo-bg border-t border-border/60 px-6 py-24 md:px-10 md:py-28">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <Image
            src={closingCta.mascot.src}
            alt={closingCta.mascot.alt}
            width={64}
            height={64}
            className="mb-6 size-14 object-contain opacity-95"
          />
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-5xl">
            {closingCta.headlinePrefix}
            <span className="text-primary">{closingCta.headlineHighlight}</span>
            {closingCta.headlineSuffix}
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            {closingCta.subtitle}
          </p>
          <div className="mt-8">
            <Button asChild size="lg" className="h-11 px-6">
              <Link href={closingCta.cta.href}>
                {closingCta.cta.label}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/60 px-6 py-8 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
          <p>{footer.credit}</p>

          <nav className="flex items-center gap-6 text-xs">
            {footer.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </main>
  );
}
