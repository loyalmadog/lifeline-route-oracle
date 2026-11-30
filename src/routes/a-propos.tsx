import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { Glass } from "@/components/vt/ui";

export const Route = createFileRoute("/a-propos")({
  head: () => ({ meta: [
    { title: "À propos — VITAL TECH Groupe 1" }, { name: "description", content: "Groupe 1 : Abdessamad, Yannis et François développent le questionnaire intelligent de VITAL TECH." },
    { property: "og:title", content: "À propos — VITAL TECH Groupe 1" }, { property: "og:description", content: "Groupe 1 : Abdessamad, Yannis et François développent le questionnaire intelligent de VITAL TECH." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: About,
});

function About() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl">
      <Glass className="space-y-6 text-center">
        <Users className="mx-auto h-12 w-12 text-accent" />
        <h1 className="font-display text-4xl font-bold text-gradient">GROUPE 1</h1>
        <div className="flex flex-wrap justify-center gap-3">
          {["Abdessamad", "Yannis", "François"].map((n, i) => (
            <motion.span key={n} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 + i * 0.15 }}
              className="rounded-full border border-accent/50 bg-accent/10 px-5 py-2 font-display font-semibold shadow-glow">{n}</motion.span>
          ))}
        </div>
        <p className="text-muted-foreground">Notre mission consiste à développer un questionnaire intelligent permettant de vérifier les informations d'une livraison, le poids du chargement et les conditions météorologiques avant une mission.</p>
      </Glass>
    </motion.div>
  );
}
