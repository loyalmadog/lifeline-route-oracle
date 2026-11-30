import { createFileRoute } from "@tanstack/react-router";
import { Questionnaire } from "@/components/vt/Questionnaire";

export const Route = createFileRoute("/questionnaire")({
  head: () => ({ meta: [
    { title: "Questionnaire de mission — VITAL TECH" }, { name: "description", content: "Préparez votre mission de livraison d'urgence en 4 étapes : mission, poids, météo, vérification." },
    { property: "og:title", content: "Questionnaire de mission — VITAL TECH" }, { property: "og:description", content: "Préparez votre mission de livraison d'urgence en 4 étapes : mission, poids, météo, vérification." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Questionnaire,
});
