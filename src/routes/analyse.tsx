import { createFileRoute } from "@tanstack/react-router";
import { Results } from "@/components/vt/Results";

export const Route = createFileRoute("/analyse")({
  head: () => ({ meta: [
    { title: "Analyse de mission — VITAL TECH" }, { name: "description", content: "Analyse automatique du poids, de la météo et de la mission, avec rapport PDF." },
    { property: "og:title", content: "Analyse de mission — VITAL TECH" }, { property: "og:description", content: "Analyse automatique du poids, de la météo et de la mission, avec rapport PDF." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Results,
});
