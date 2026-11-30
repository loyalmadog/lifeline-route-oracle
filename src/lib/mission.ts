export type Urgency = "Faible" | "Modéré" | "Élevé" | "Critique";
export type Status = "ok" | "warn" | "over";

export interface MissionData {
  firstName: string;
  destination: string;
  material: string;
  reason: string;
  urgency: Urgency | "";
  weight: number;
  maxWeight: number;
  windSpeed: number;
  windDirection: string;
  temperature: number;
  conditions: string;
  rain: boolean;
  windLimit: number;
  weatherSource: "manuel" | "api";
  confirmed: boolean;
}

export const emptyMission: MissionData = {
  firstName: "", destination: "", material: "", reason: "", urgency: "",
  weight: 0, maxWeight: 0, windSpeed: 0, windDirection: "N", temperature: 15,
  conditions: "Dégagé", rain: false, windLimit: 0, weatherSource: "manuel", confirmed: false,
};

/** Weight: <85% of the user-set limit is fine, 85–100% is close, above 100% is exceeded. */
export function weightStatus(weight: number, max: number): { pct: number; status: Status } {
  if (max <= 0) return { pct: 0, status: "warn" };
  const pct = (weight / max) * 100;
  return { pct, status: pct > 100 ? "over" : pct >= 85 ? "warn" : "ok" };
}

export type WindLevel = "Vent faible" | "Vent modéré" | "Vent fort" | "Conditions potentiellement dangereuses";

/** Wind relative to the user-set drone limit: <50% faible, <80% modéré, ≤100% fort, above = dangereux. */
export function windStatus(speed: number, limit: number, rain: boolean): { level: WindLevel; status: Status; ratio: number } {
  if (limit <= 0) return { level: "Vent modéré", status: "warn", ratio: 0 };
  const ratio = speed / limit;
  const level: WindLevel = ratio > 1 ? "Conditions potentiellement dangereuses" : ratio >= 0.8 ? "Vent fort" : ratio >= 0.5 ? "Vent modéré" : "Vent faible";
  let status: Status = ratio > 1 ? "over" : ratio >= 0.8 ? "warn" : "ok";
  if (status === "ok" && rain) status = "warn";
  return { level, status, ratio };
}

export type Verdict = "CONDITIONS FAVORABLES" | "VÉRIFICATION NÉCESSAIRE" | "MISSION NON VALIDÉE";

export function overall(m: MissionData): { verdict: Verdict; status: Status; weight: Status; weather: Status } {
  const w = weightStatus(m.weight, m.maxWeight).status;
  const wx = windStatus(m.windSpeed, m.windLimit, m.rain).status;
  const status: Status = w === "over" || wx === "over" ? "over" : w === "warn" || wx === "warn" ? "warn" : "ok";
  const verdict: Verdict = status === "over" ? "MISSION NON VALIDÉE" : status === "warn" ? "VÉRIFICATION NÉCESSAIRE" : "CONDITIONS FAVORABLES";
  return { verdict, status, weight: w, weather: wx };
}

export function stepErrors(step: number, m: MissionData): string[] {
  const e: string[] = [];
  if (step === 0) {
    if (!m.firstName.trim()) e.push("prénom");
    if (!m.destination.trim()) e.push("destination");
    if (!m.material.trim()) e.push("type de matériel");
    if (!m.reason.trim()) e.push("raison de la livraison");
    if (!m.urgency) e.push("niveau d'urgence");
  }
  if (step === 1) {
    if (!(m.maxWeight > 0)) e.push("poids maximal autorisé");
    if (!(m.weight > 0)) e.push("poids du colis");
  }
  if (step === 2) {
    if (!(m.windLimit > 0)) e.push("limite de vent du drone");
    if (!m.conditions.trim()) e.push("conditions météo");
  }
  if (step === 3 && !m.confirmed) e.push("confirmation de vérification");
  return e;
}
