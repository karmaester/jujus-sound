import type { Metadata } from "next";
import ChordBuilder from "@/components/chords/ChordBuilder";

export const metadata: Metadata = {
  description:
    "Construye 20 acordes desde cero: mira los intervalos que los forman, entiende qué aporta cada uno y escúchalos nota por nota, directo desde el navegador.",
};

export default function AcordesPage() {
  return <ChordBuilder />;
}
