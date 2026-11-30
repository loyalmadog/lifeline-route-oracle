import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, CloudSun, Scale, ClipboardCheck } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "VITAL TECH — La technologie au service de l'urgence vitale" }, { name: "description", content: "Préparez votre mission. Vérifiez les conditions. Agissez intelligemment." },
    { property: "og:title", content: "VITAL TECH — La technologie au service de l'urgence vitale" }, { property: "og:description", content: "Préparez votre mission. Vérifiez les conditions. Agissez intelligemment." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});

const features = [
  { icon: ClipboardCheck, t: "Mission", d: "Destination, matériel, urgence." },
  { icon: Scale, t: "Chargement", d: "Poids comparé à votre limite." },
  { icon: CloudSun, t: "Météo", d: "Vent réel ou saisi, jauge animée." },
];

function Index() {
  return (
    <section className="relative flex min-h-[75vh] flex-col items-center justify-center text-center">
      <svg aria-hidden viewBox="0 0 400 400" className="radar pointer-events-none absolute -z-0 h-[36rem] w-[36rem] max-w-full opacity-30">
        {[60, 110, 160, 190].map((r) => <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="var(--accent)" strokeWidth="0.6" />)}
        <path d="M200 200 L200 10 A190 190 0 0 1 334 66 Z" fill="url(#g)" />
        <defs><linearGradient id="g"><stop offset="0" stopColor="var(--accent)" stopOpacity="0.5" /><stop offset="1" stopColor="var(--accent)" stopOpacity="0" /></linearGradient></defs>
      </svg>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative mb-4 rounded-full border border-accent/40 bg-accent/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-accent">Groupe 1 · Préparation de mission</motion.p>
      <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="relative font-display text-6xl font-bold tracking-tight text-gradient sm:text-8xl">VITAL TECH</motion.h1>
      <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="relative mt-6 max-w-2xl text-lg text-foreground sm:text-2xl">Préparez votre mission. Vérifiez les conditions. Agissez intelligemment.</motion.p>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="relative mt-3 italic text-muted-foreground">« La technologie au service de l'urgence vitale. »</motion.p>
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.55 }} className="relative mt-10">
        <Link to="/questionnaire" className="group inline-flex items-center gap-3 rounded-full bg-gradient-primary px-8 py-4 font-display font-bold tracking-wider text-primary-foreground shadow-glow transition hover:scale-105 hover:shadow-glow-lg">
          COMMENCER LE QUESTIONNAIRE <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
        </Link>
      </motion.div>
      <div className="relative mt-16 grid w-full max-w-3xl gap-4 sm:grid-cols-3">
        {features.map((f, i) => (
          <motion.div key={f.t} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 + i * 0.12 }} whileHover={{ y: -4 }} className="glass rounded-2xl p-5 text-left">
            <f.icon className="icon-float mb-3 h-7 w-7 text-accent" />
            <div className="font-display font-bold">{f.t}</div><div className="text-sm text-muted-foreground">{f.d}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
