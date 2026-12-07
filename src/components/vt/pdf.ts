import type { MissionData } from "@/lib/mission";
import { overall, recommendVehicle, weightStatus, windStatus } from "@/lib/mission";

export async function downloadReport(m: MissionData) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  const o = overall(m), w = weightStatus(m.weight, m.maxWeight), ws = windStatus(m.windSpeed, m.windLimit, m.rain);
  const color: Record<string, [number, number, number]> = { ok: [16, 160, 90], warn: [220, 140, 20], over: [210, 40, 50] };
  doc.setFillColor(8, 14, 36); doc.rect(0, 0, 210, 34, "F");
  doc.setTextColor(255, 255, 255); doc.setFontSize(22); doc.text("VITAL TECH", 14, 16);
  doc.setFontSize(10); doc.text("Rapport de préparation de mission — Groupe 1", 14, 25);
  doc.text(new Date().toLocaleString("fr-FR"), 196, 25, { align: "right" });
  const c = color[o.status] ?? [0, 0, 0];
  doc.setFillColor(c[0], c[1], c[2]); doc.roundedRect(14, 42, 182, 16, 3, 3, "F");
  doc.setFontSize(14); doc.text(o.verdict, 105, 52, { align: "center" });
  let y = 70;
  const section = (title: string, rows: [string, string][]) => {
    doc.setTextColor(20, 90, 200); doc.setFontSize(13); doc.text(title, 14, y); y += 7;
    doc.setTextColor(30, 30, 40); doc.setFontSize(10);
    rows.forEach(([k, v]) => { doc.text(k, 18, y); doc.text(doc.splitTextToSize(v || "—", 110), 80, y); y += 7; });
    y += 4;
  };
  const rec = recommendVehicle(m);
  section("Moyen recommandé", [["Véhicule", rec.vehicle === "drone" ? "DRONE" : "VOITURE"], ...rec.reasons.map((r, i): [string, string] => [i === 0 ? "Justification" : "", r])]);
  section("Mission", [["Distance", `${m.distance} km`], ["Autonomie drone", `${m.droneRange} km`], ["Pilote", m.firstName], ["Destination", m.destination], ["Matériel", m.material], ["Raison", m.reason], ["Urgence", m.urgency]]);
  section("Poids", [["Poids du colis", `${m.weight} g`], ["Limite configurée", `${m.maxWeight} g`], ["Capacité utilisée", `${Math.round(w.pct)} %`], ["État", { ok: "Acceptable", warn: "Proche de la limite", over: "Limite dépassée" }[w.status]]]);
  section("Météo", [["Vent", `${m.windSpeed} km/h, direction ${m.windDirection}`], ["Limite de vent", `${m.windLimit} km/h`], ["Température", `${m.temperature} °C`], ["Conditions", `${m.conditions}${m.rain ? " — pluie" : ""}`], ["Évaluation", ws.level], ["Source", m.weatherSource === "api" ? "Open-Meteo" : "Saisie manuelle"]]);
  doc.setFontSize(8); doc.setTextColor(110, 110, 120);
  doc.text(doc.splitTextToSize("Ce résultat est une aide à la décision et ne constitue pas une autorisation de vol. Il doit tenir compte des limites réelles du drone, des règles de sécurité et de la réglementation applicable.", 182), 14, 280);
  doc.save(`vitaltech-rapport-${(m.destination || "mission").replace(/[^\w-]+/g, "_")}.pdf`);
}
