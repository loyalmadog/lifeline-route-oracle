import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, CloudRain, CloudSun, Compass, Loader2, Package, Rocket, Scale, Thermometer, User, Wind } from "lucide-react";
import { useMission } from "./store";
import { Bar, Field, Gauge, Glass, GlowButton, inputCls, statusColor } from "./ui";
import { stepErrors, weightStatus, windStatus, type Urgency } from "@/lib/mission";
import { directions, fetchWeather } from "./weather";

const steps = [
  { title: "Présentons votre mission", icon: User },
  { title: "Analyse du chargement", icon: Scale },
  { title: "Vérification des conditions météo", icon: CloudSun },
  { title: "Vérifions votre mission", icon: CheckCircle2 },
];
const urgencies: Urgency[] = ["Faible", "Modéré", "Élevé", "Critique"];

export function Questionnaire() {
  const { mission: m, update, step, setStep } = useMission();
  const [errors, setErrors] = useState<string[]>([]);
  const [dir, setDir] = useState(1);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const go = (n: number) => {
    if (n > step) {
      const e = stepErrors(step, m);
      setErrors(e);
      if (e.length) return;
    } else setErrors([]);
    setDir(n > step ? 1 : -1);
    setStep(n);
  };
  const finish = () => {
    const e = stepErrors(3, m);
    setErrors(e);
    if (!e.length) navigate({ to: "/analyse" });
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8">
        <div className="mb-3 flex justify-between text-xs uppercase tracking-widest text-muted-foreground">
          <span>Étape {step + 1} / 4</span><span>{Math.round(((step + 1) / 4) * 100)} %</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <motion.div className="h-full bg-gradient-primary shadow-glow" animate={{ width: `${((step + 1) / 4) * 100}%` }} transition={{ type: "spring", stiffness: 90, damping: 20 }} />
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {steps.map((s, i) => (
            <div key={s.title} className={`flex flex-col items-center gap-1 text-center text-[11px] ${i <= step ? "text-accent" : "text-muted-foreground"}`}>
              <span className={`grid h-9 w-9 place-items-center rounded-full border ${i <= step ? "border-accent bg-accent/15 shadow-glow" : "border-border"}`}><s.icon className="h-4 w-4" /></span>
              <span className="hidden sm:block">{s.title}</span>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait" custom={dir}>
        <motion.div key={step} custom={dir} initial={{ opacity: 0, x: 60 * dir, filter: "blur(6px)" }} animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, x: -60 * dir, filter: "blur(6px)" }} transition={{ duration: 0.35 }}>
          <Glass className="space-y-6">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">{steps[step]?.title}</h2>
            {step === 0 && StepMission()}
            {step === 1 && StepWeight()}
            {step === 2 && StepWeather()}
            {step === 3 && StepReview()}
            {errors.length > 0 && (
              <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} role="alert" className="flex gap-2 rounded-xl border border-destructive/50 bg-destructive/10 p-3 text-sm">
                <AlertTriangle className="h-5 w-5 shrink-0 text-destructive" />
                <span>Champs obligatoires à compléter : {errors.join(", ")}.</span>
              </motion.div>
            )}
          </Glass>
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex justify-between gap-3">
        <GlowButton variant="ghost" onClick={() => go(step - 1)} disabled={step === 0}><ArrowLeft className="h-4 w-4" /> Précédent</GlowButton>
        {step < 3
          ? <GlowButton onClick={() => go(step + 1)}>Suivant <ArrowRight className="h-4 w-4" /></GlowButton>
          : <GlowButton onClick={finish}><Rocket className="h-4 w-4" /> ANALYSER MA MISSION</GlowButton>}
      </div>
    </div>
  );

  function StepMission() {
    return (
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Quel est votre prénom ? *"><input className={inputCls} value={m.firstName} maxLength={60} onChange={(e) => update({ firstName: e.target.value })} placeholder="Ex. Yannis" /></Field>
        <Field label="Quelle est la destination de la livraison ? *"><input className={inputCls} value={m.destination} maxLength={120} onChange={(e) => update({ destination: e.target.value })} placeholder="Ex. Lyon" /></Field>
        <Field label="Quel type de matériel doit être transporté ? *"><input className={inputCls} value={m.material} maxLength={120} onChange={(e) => update({ material: e.target.value })} placeholder="Ex. Défibrillateur" /></Field>
        <Field label="Quelle est la raison de cette livraison ? *"><input className={inputCls} value={m.reason} maxLength={200} onChange={(e) => update({ reason: e.target.value })} placeholder="Ex. Arrêt cardiaque signalé" /></Field>
        <Field label="Quelle distance faut-il parcourir ? (km) *"><input type="number" min={0} step={0.1} className={inputCls} value={m.distance || ""} onChange={(e) => update({ distance: Math.max(0, Number(e.target.value)) })} placeholder="Ex. 4.5" /></Field>
        <div className="sm:col-span-2">
          <span className="text-sm font-medium text-muted-foreground">Quel est le niveau d'urgence ? *</span>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {urgencies.map((u, i) => (
              <motion.button key={u} type="button" whileHover={{ y: -2 }} onClick={() => update({ urgency: u })}
                className={`rounded-xl border px-3 py-3 font-display text-sm font-semibold transition ${m.urgency === u ? "border-accent bg-accent/15 shadow-glow" : "border-border bg-card/30 hover:border-accent/60"}`}>
                <span className="mx-auto mb-1 block h-1.5 w-8 rounded-full" style={{ background: ["var(--success)", "var(--accent)", "var(--warning)", "var(--destructive)"][i] }} />{u}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  function StepWeight() {
    const w = weightStatus(m.weight, m.maxWeight);
    const sliderMax = Math.max(m.maxWeight * 1.5, 1000);
    const label = { ok: "Poids acceptable", warn: "Proche de la limite", over: "Limite dépassée" }[w.status];
    return (
      <div className="space-y-6">
        <Field label="Quel est le poids maximal autorisé pour le matériel utilisé ? (g) *">
          <input type="number" min={0} className={inputCls} value={m.maxWeight || ""} onChange={(e) => update({ maxWeight: Math.max(0, Number(e.target.value)) })} placeholder="Selon les caractéristiques constructeur" />
        </Field>
        <Field label="Quelle est l'autonomie du drone ? (km, distance maximale) *">
          <input type="number" min={0} step={0.5} className={inputCls} value={m.droneRange || ""} onChange={(e) => update({ droneRange: Math.max(0, Number(e.target.value)) })} placeholder="Ex. 10" />
        </Field>
        <Field label={`Quel est le poids du colis en grammes ? * — ${m.weight} g`}>
          <input type="range" min={0} max={sliderMax} step={10} value={m.weight} onChange={(e) => update({ weight: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
          <input type="number" min={0} className={inputCls} value={m.weight || ""} onChange={(e) => update({ weight: Math.max(0, Number(e.target.value)) })} placeholder="Poids en grammes" />
        </Field>
        <div className="grid grid-cols-3 gap-3 text-center">
          {[["Poids actuel", `${m.weight} g`], ["Poids maximal", m.maxWeight ? `${m.maxWeight} g` : "—"], ["Capacité", m.maxWeight ? `${Math.round(w.pct)} %` : "—"]].map(([k, v]) => (
            <div key={k} className="rounded-xl border border-border bg-card/30 p-3"><div className="text-xs text-muted-foreground">{k}</div><div className="font-display text-xl font-bold">{v}</div></div>
          ))}
        </div>
        {m.maxWeight > 0 ? (
          <>
            <Bar pct={w.pct} status={w.status} />
            <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: statusColor[w.status] }}><Package className="h-4 w-4" /> {label}</div>
            {w.status === "over" && (
              <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} role="alert" className="flex gap-2 rounded-xl border border-destructive bg-destructive/15 p-4 text-sm">
                <AlertTriangle className="h-5 w-5 shrink-0 text-destructive" /> Alerte : le colis dépasse de {m.weight - m.maxWeight} g la limite que vous avez définie. Réduisez le chargement.
              </motion.div>
            )}
          </>
        ) : <p className="text-sm text-muted-foreground">Indiquez la limite du matériel (données constructeur) pour activer l'analyse.</p>}
      </div>
    );
  }

  function StepWeather() {
    const ws = windStatus(m.windSpeed, m.windLimit, m.rain);
    const load = async () => {
      setLoading(true); setMsg("");
      try { const r = await fetchWeather(m.destination); update({ ...r, weatherSource: "api" }); setMsg(`Données réelles chargées pour ${r.place}.`); }
      catch { setMsg("Impossible de récupérer la météo pour cette destination. Saisissez les valeurs manuellement."); }
      finally { setLoading(false); }
    };
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <GlowButton variant="ghost" onClick={load} disabled={loading || !m.destination}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CloudSun className="h-4 w-4" />} Météo réelle : {m.destination || "destination"}
          </GlowButton>
          <span className="text-xs text-muted-foreground">Source : {m.weatherSource === "api" ? "Open-Meteo (temps réel)" : "saisie manuelle"}</span>
        </div>
        {msg && <p className="text-sm text-accent">{msg}</p>}
        <div className="grid items-center gap-6 md:grid-cols-2">
          <div>
            <Gauge value={m.windSpeed} max={m.windLimit} status={ws.status} unit="km/h" label={m.windLimit > 0 ? ws.level : "Limite à définir"} />
            <div className="flex justify-center"><Wind className="wind-spin h-6 w-6 text-accent" style={{ animationDuration: `${Math.max(0.4, 4 - m.windSpeed / 15)}s` }} /></div>
          </div>
          <div className="space-y-4">
            <Field label="Limite de vent du drone (km/h, constructeur) *"><input type="number" min={0} className={inputCls} value={m.windLimit || ""} onChange={(e) => update({ windLimit: Math.max(0, Number(e.target.value)) })} placeholder="Ex. selon la fiche technique" /></Field>
            <Field label={`Vitesse du vent — ${m.windSpeed} km/h`}><input type="range" min={0} max={120} value={m.windSpeed} onChange={(e) => update({ windSpeed: Number(e.target.value), weatherSource: "manuel" })} className="w-full accent-[var(--accent)]" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Direction"><div className="relative"><Compass className="absolute left-3 top-3.5 h-4 w-4 text-accent" /><select className={`${inputCls} pl-9`} value={m.windDirection} onChange={(e) => update({ windDirection: e.target.value })}>{directions.map((d) => <option key={d} className="bg-background">{d}</option>)}</select></div></Field>
              <Field label="Température (°C)"><div className="relative"><Thermometer className="absolute left-3 top-3.5 h-4 w-4 text-accent" /><input type="number" className={`${inputCls} pl-9`} value={m.temperature} onChange={(e) => update({ temperature: Number(e.target.value) })} /></div></Field>
            </div>
            <Field label="Conditions météorologiques *"><input className={inputCls} value={m.conditions} maxLength={60} onChange={(e) => update({ conditions: e.target.value })} /></Field>
            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-card/30 p-3">
              <input type="checkbox" checked={m.rain} onChange={(e) => update({ rain: e.target.checked })} className="h-4 w-4 accent-[var(--accent)]" />
              <CloudRain className={`h-5 w-5 ${m.rain ? "rain-bob text-accent" : "text-muted-foreground"}`} /> Présence de pluie
            </label>
          </div>
        </div>
        {m.windLimit > 0 && (
          <div className="rounded-xl border p-3 text-sm" style={{ borderColor: statusColor[ws.status], background: `color-mix(in oklab, ${statusColor[ws.status]} 12%, transparent)` }}>
            <strong>{ws.level}</strong> — {Math.round(ws.ratio * 100)} % de la limite configurée.{m.rain && " Pluie signalée : vérification recommandée."}
          </div>
        )}
      </div>
    );
  }

  function StepReview() {
    const rows: [string, string][] = [
      ["Pilote", m.firstName], ["Raison", m.reason], ["Urgence", m.urgency], ["Destination", m.destination], ["Distance", `${m.distance} km`], ["Autonomie du drone", `${m.droneRange} km`], ["Type de matériel", m.material],
      ["Poids du colis", `${m.weight} g`], ["Limite de poids", `${m.maxWeight} g`], ["Vitesse du vent", `${m.windSpeed} km/h (${m.windDirection})`],
      ["Limite de vent", `${m.windLimit} km/h`], ["Conditions météo", `${m.conditions}, ${m.temperature} °C${m.rain ? ", pluie" : ""}`],
    ];
    return (
      <div className="space-y-5">
        <div className="grid gap-2 sm:grid-cols-2">
          {rows.map(([k, v], i) => (
            <motion.div key={k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="rounded-xl border border-border bg-card/30 p-3">
              <div className="text-xs text-muted-foreground">{k}</div><div className="break-words font-semibold">{v || "—"}</div>
            </motion.div>
          ))}
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-accent/40 bg-accent/5 p-4">
          <input type="checkbox" checked={m.confirmed} onChange={(e) => update({ confirmed: e.target.checked })} className="mt-1 h-4 w-4 accent-[var(--accent)]" />
          <span className="text-sm">Je confirme avoir vérifié les informations saisies.</span>
        </label>
      </div>
    );
  }
}
