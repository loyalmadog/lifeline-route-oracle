const dirs = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
export const directions = dirs;
const codes: Record<number, string> = { 0: "Dégagé", 1: "Peu nuageux", 2: "Partiellement nuageux", 3: "Couvert", 45: "Brouillard", 48: "Brouillard givrant", 51: "Bruine", 53: "Bruine", 55: "Bruine dense", 61: "Pluie faible", 63: "Pluie", 65: "Forte pluie", 71: "Neige", 73: "Neige", 75: "Forte neige", 80: "Averses", 81: "Averses", 82: "Fortes averses", 95: "Orage", 96: "Orage avec grêle", 99: "Orage avec grêle" };

/** Real weather from Open-Meteo (free, no key). */
export async function fetchWeather(place: string) {
  const g = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=fr`).then((r) => r.json());
  const loc = g?.results?.[0];
  if (!loc) throw new Error("Lieu introuvable");
  const w = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,wind_speed_10m,wind_direction_10m,precipitation,weather_code&wind_speed_unit=kmh`).then((r) => r.json());
  const c = w.current;
  const code = Number(c.weather_code);
  return {
    place: `${loc.name}${loc.country ? ", " + loc.country : ""}`,
    windSpeed: Math.round(Number(c.wind_speed_10m)),
    windDirection: dirs[Math.round(Number(c.wind_direction_10m) / 45) % 8] ?? "N",
    temperature: Math.round(Number(c.temperature_2m)),
    conditions: codes[code] ?? "Variable",
    rain: Number(c.precipitation) > 0 || (code >= 51 && code <= 82) || code >= 95,
  };
}
