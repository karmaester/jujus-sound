import type { Metadata } from "next";
import WorldScales from "@/components/scales/WorldScales";
import { SCALES } from "@/lib/scales/data";

export const metadata: Metadata = {
  description:
    "Explora 32 escalas musicales del mundo: aprende la física del sonido, escucha su historia y tócalas en rueda, piano y guitarra, directo desde el navegador.",
};

interface EscalasPageProps {
  /** Next.js 16 hands search params over as a promise. */
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * `/escalas?scale=<id>` opens the atlas straight on one scale in the Explore
 * tab — the landing target for the cross-links in the chord builder.
 *
 * An unknown, empty or repeated id is not an error: the atlas falls back to its
 * default view rather than 404-ing on a hand-typed or outdated link.
 */
export default async function EscalasPage({ searchParams }: EscalasPageProps) {
  const { scale } = await searchParams;
  const requested = Array.isArray(scale) ? scale[0] : scale;
  const known = requested !== undefined && SCALES.some((s) => s.id === requested);

  return (
    <WorldScales
      initialScaleId={known ? requested : undefined}
      initialTab={known ? "explore" : "learn"}
    />
  );
}
