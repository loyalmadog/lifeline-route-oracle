import { describe, it, expect } from "vitest";
import { weightStatus, windStatus, overall, emptyMission } from "../lib/mission";

describe("règles mission", () => {
  it("poids : vert, orange, rouge", () => {
    expect(weightStatus(500, 1000).status).toBe("ok");
    expect(weightStatus(900, 1000).status).toBe("warn");
    expect(weightStatus(1100, 1000).status).toBe("over");
  });
  it("vent au-dessus de la limite = dangereux", () => {
    expect(windStatus(40, 30, false).status).toBe("over");
    expect(windStatus(10, 30, false).level).toBe("Vent faible");
  });
  it("verdict global", () => {
    const base = { ...emptyMission, weight: 500, maxWeight: 1000, windSpeed: 10, windLimit: 30 };
    expect(overall(base).verdict).toBe("CONDITIONS FAVORABLES");
    expect(overall({ ...base, rain: true }).verdict).toBe("VÉRIFICATION NÉCESSAIRE");
    expect(overall({ ...base, weight: 1200 }).verdict).toBe("MISSION NON VALIDÉE");
  });
});
