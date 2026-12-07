import { motion } from "framer-motion";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AlertOctagon, AlertTriangle, CloudSun, Car, Download, Edit3, Plane, MapPin, RotateCcw, Scale, ShieldCheck } from "lucide-react";
import { useMission } from "./store";
import { Bar, Gauge, Glass, GlowButton, statusColor } from "./ui";
import { overall, recommendVehicle, stepErrors, weightStatus, windStatus, type Status } from "@/lib/mission";
import { downloadReport } from "./pdf";

const stateLabel: Record<Status, string> = { ok: "Conforme", warn: "À vérifier", over: "Dépassé" };

export function Results() {
  const { mission: m, setStep, reset } = useMission();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const incomplete = [0, 1, 2].some((s) => stepErrors(s, m).length > 0);
  if (incomplete) {
    return (
      <Glass className="mx-auto max-w-lg space-y-4 text-center">
        <h1 className="font-display text-2xl font-bold">Aucune mission à analyser</h1>
        <p className="text-muted-foreground">Complétez d'abord le questionnaire pour obtenir une analyse.</p>
        <Link to="/questionnaire" className="inline-block rounded-full bg-gradient-primary px-6 py-3 font-display text-sm font-bold text-primary-foreground shadow-glow">COMMENCER LE QUESTIONNAIRE</Link>
      </Glass>
    );
  }
  const o = overall(m), w = weightStatus(m.weight, m.maxWeight), ws = windStatus(m.windSpeed, m.windLimit, m.rain);
  const VIcon = o.status === "ok" ? ShieldCheck : o.status === "warn" ? AlertTriangle : AlertOctagon;
  const desc = { ok: "Les paramètres renseignés respectent les limites configurées.", warn: "Certains paramètres doivent être contrôlés.", over: "Au moins une limite configurée est dépassée." }[o.status];
  const rec = recommendVehicle(m);
  const VehIcon = rec.vehicle === "drone" ? Plane : Car;
  const card = (i: number) => ({ initial: { opacity: 0, y: 30 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.2 + i * 0.15 } });

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 120, damping: 14 }}
        className="glass relative overflow-hidden rounded-3xl p-8 text-center" style={{ borderColor: statusColor[o.status], boxShadow: `0 0 60px -10px ${statusColor[o.status]}` }}>
        <motion.div className="absolute inset-0" initial={{ opacity: 0.6, scale: 0 }} animate={{ opacity: 0, scale: 3 }} transition={{ duration: 1.4 }}
          style={{ background: `radial-gradient(circle, ${statusColor[o.status]}, transparent 60%)` }} />
        <motion.div initial={{ rotate: -180, scale: 0 }} animate={{ rotate: 0, scale: 1 }} transition={{ delay: 0.2, type: "spring" }} className="mx-auto mb-4 w-fit">
          <VIcon className="h-16 w-16" style={{ color: statusColor[o.status], filter: `drop-shadow(0 0 12px ${statusColor[o.status]})` }} />
        </motion.div>
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Résultat général — mission de {m.firstName}</p>
        <h1 className="mt-2 font-display text-3xl font-bold sm:text-5xl" style={{ color: statusColor[o.status] }}>{o.verdict}</h1>
        <p className="mt-3 text-muted-foreground">{desc}</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        <Glass className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
          <div className="mx-auto grid h-28 w-28 place-items-center rounded-3xl bg-gradient-primary shadow-glow">
            <VehIcon className="h-14 w-14 text-primary-foreground" />
          </div>
          <div className="min-w-0 space-y-3 text-center md:text-left">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Moyen de livraison recommandé</p>
            <h2 className="font-display text-3xl font-bold sm:text-4xl text-accent">{rec.vehicle === "drone" ? "DRONE" : "VOITURE"}</h2>
            <ul className="space-y-1 text-sm text-muted-foreground">
              {rec.reasons.map((r) => <li key={r}>• {r}</li>)}
            </ul>
          </div>
        </Glass>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-3">
        <motion.div {...card(0)}><Glass className="h-full space-y-4">
          <Head icon={Scale} title="Poids" status={w.status} />
          <div className="font-display text-4xl font-bold">{m.weight} g</div>
          <p className="text-sm text-muted-foreground">Limite configurée : {m.maxWeight} g · {Math.round(w.pct)} %</p>
          <Bar pct={w.pct} status={w.status} />
        </Glass></motion.div>
        <motion.div {...card(1)}><Glass className="h-full space-y-2">
          <Head icon={CloudSun} title="Météo" status={ws.status} />
          <div className="scale-75 -my-8"><Gauge value={m.windSpeed} max={m.windLimit} status={ws.status} unit="km/h" label={ws.level} /></div>
          <p className="text-sm text-muted-foreground">Direction {m.windDirection} · {m.temperature} °C · {m.conditions}{m.rain ? " · pluie" : ""}</p>
          <p className="text-sm text-muted-foreground">Limite : {m.windLimit} km/h</p>
        </Glass></motion.div>
        <motion.div {...card(2)}><Glass className="h-full space-y-3">
          <Head icon={MapPin} title="Mission" />
          <div className="font-display text-2xl font-bold break-words">{m.destination}</div>
          <p className="text-sm"><span className="text-muted-foreground">Distance :</span> <strong>{m.distance} km</strong></p>
          <p className="text-sm"><span className="text-muted-foreground">Urgence :</span> <strong>{m.urgency}</strong></p>
          <p className="text-sm"><span className="text-muted-foreground">Colis :</span> {m.material}</p>
          <p className="text-sm"><span className="text-muted-foreground">Raison :</span> {m.reason}</p>
        </Glass></motion.div>
      </div>

      <p className="rounded-xl border border-warning/50 bg-warning/10 p-4 text-sm">
        <strong>Important :</strong> ce résultat est une aide à la décision et ne constitue pas une autorisation de vol. Il doit tenir compte des limites réelles du drone, des règles de sécurité et de la réglementation applicable.
      </p>

      <div className="flex flex-wrap justify-center gap-3">
        <GlowButton variant="ghost" onClick={() => { setStep(0); navigate({ to: "/questionnaire" }); }}><Edit3 className="h-4 w-4" /> MODIFIER MES RÉPONSES</GlowButton>
        <GlowButton disabled={busy} onClick={async () => { setBusy(true); try { await downloadReport(m); } finally { setBusy(false); } }}><Download className="h-4 w-4" /> TÉLÉCHARGER LE RAPPORT PDF</GlowButton>
        <GlowButton variant="ghost" onClick={() => { reset(); navigate({ to: "/questionnaire" }); }}><RotateCcw className="h-4 w-4" /> NOUVELLE MISSION</GlowButton>
      </div>
    </div>
  );
}

function Head({ icon: Icon, title, status }: { icon: typeof Scale; title: string; status?: Status }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2"><span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/20 text-accent"><Icon className="h-5 w-5" /></span><h2 className="font-display text-lg font-bold">{title}</h2></div>
      {status && <span className="rounded-full px-3 py-1 text-xs font-semibold" style={{ color: statusColor[status], background: `color-mix(in oklab, ${statusColor[status]} 15%, transparent)` }}>{stateLabel[status]}</span>}
    </div>
  );
}
