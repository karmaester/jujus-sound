import type { Metadata } from "next";
import WorldScales from "@/components/scales/WorldScales";

export const metadata: Metadata = {
  description:
    "Explora 32 escalas musicales del mundo: aprende la física del sonido, escucha su historia y tócalas en rueda, piano y guitarra, directo desde el navegador.",
};

export default function EscalasPage() {
  return <WorldScales />;
}
