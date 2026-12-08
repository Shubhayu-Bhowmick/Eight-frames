import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ModuleMap } from "@/components/maps/module-map";
import { StickyLayer } from "@/components/notes/sticky-layer";
import { SiteHeader } from "@/components/site-header";
import { getCourse, getModule } from "@/lib/content";

export function generateStaticParams() {
  return getCourse()
    .modules.filter((m) => m.status === "open")
    .map((m) => ({ module: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[module]">): Promise<Metadata> {
  const { module: slug } = await params;
  const mod = getModule(slug);
  return mod ? { title: `Module ${mod.number}: ${mod.title} · 8 Frames`, description: mod.question } : {};
}

export default async function ModulePage({ params }: PageProps<"/learn/[module]">) {
  const { module: slug } = await params;
  const mod = getModule(slug);
  if (!mod || mod.status !== "open") notFound();
  const nextModule = getCourse().modules.find((m) => m.number === mod.number + 1);

  return (
    <div data-page-root className="grid-paper flex-1">
      <SiteHeader crumbs={[{ label: `Module ${mod.number}: ${mod.title}` }]} />
      <main className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-10">
        <ModuleMap module={mod} nextModule={nextModule} />
        <StickyLayer pageTitle={`Module ${mod.number} map`} />
      </main>
    </div>
  );
}
