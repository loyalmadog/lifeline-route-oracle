import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { emptyMission, type MissionData } from "@/lib/mission";

interface Ctx { mission: MissionData; update: (p: Partial<MissionData>) => void; reset: () => void; step: number; setStep: (n: number) => void }
const MissionCtx = createContext<Ctx | null>(null);
const KEY = "vitaltech-mission";

export function MissionProvider({ children }: { children: ReactNode }) {
  const [mission, setMission] = useState<MissionData>(emptyMission);
  const [step, setStep] = useState(0);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    try { const raw = sessionStorage.getItem(KEY); if (raw) setMission({ ...emptyMission, ...JSON.parse(raw) }); } catch { /* ignore */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) sessionStorage.setItem(KEY, JSON.stringify(mission)); }, [mission, loaded]);
  return (
    <MissionCtx.Provider value={{
      mission, step, setStep,
      update: (p) => setMission((m) => ({ ...m, ...p })),
      reset: () => { setMission(emptyMission); setStep(0); },
    }}>{children}</MissionCtx.Provider>
  );
}
export function useMission() { const c = useContext(MissionCtx); if (!c) throw new Error("MissionProvider manquant"); return c; }
