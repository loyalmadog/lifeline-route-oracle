import { motion } from "framer-motion";
import type { ReactNode } from "react";
import type { Status } from "@/lib/mission";

export const statusColor: Record<Status, string> = { ok: "var(--success)", warn: "var(--warning)", over: "var(--destructive)" };

export function Glass({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`glass rounded-2xl p-6 ${className}`}>{children}</div>;
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-2"><span className="text-sm font-medium text-muted-foreground">{label}</span>{children}</label>;
}
export const inputCls = "w-full rounded-xl border border-border bg-input/40 px-4 py-3 text-foreground outline-hidden transition placeholder:text-muted-foreground/60 focus:border-accent focus:shadow-glow";

export function GlowButton({ children, onClick, variant = "primary", disabled, type = "button" }: { children: ReactNode; onClick?: () => void; variant?: "primary" | "ghost"; disabled?: boolean; type?: "button" | "submit" }) {
  return (
    <motion.button type={type} whileHover={{ scale: disabled ? 1 : 1.03 }} whileTap={{ scale: 0.97 }} onClick={onClick} disabled={disabled}
      className={variant === "primary"
        ? "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-primary px-6 py-3 font-display text-sm font-bold tracking-wider text-primary-foreground shadow-glow transition hover:shadow-glow-lg disabled:opacity-40"
        : "inline-flex items-center justify-center gap-2 rounded-full border border-border bg-card/40 px-6 py-3 font-display text-sm font-semibold tracking-wider transition hover:border-accent hover:shadow-glow disabled:opacity-40"}>
      {children}
    </motion.button>
  );
}

export function Bar({ pct, status }: { pct: number; status: Status }) {
  return (
    <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
      <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${Math.min(pct, 100)}%` }}
        transition={{ type: "spring", stiffness: 80, damping: 18 }} style={{ background: statusColor[status], boxShadow: `0 0 16px ${statusColor[status]}` }} />
    </div>
  );
}

export function Gauge({ value, max, status, label, unit }: { value: number; max: number; status: Status; label: string; unit: string }) {
  const r = 80, c = 2 * Math.PI * r * 0.75;
  const pct = max > 0 ? Math.min(value / max, 1.2) / 1.2 : 0;
  return (
    <div className="relative mx-auto h-56 w-56">
      <svg viewBox="0 0 200 200" className="h-full w-full rotate-[135deg]">
        <circle cx="100" cy="100" r={r} fill="none" stroke="var(--muted)" strokeWidth="14" strokeDasharray={`${c} 1000`} strokeLinecap="round" />
        <motion.circle cx="100" cy="100" r={r} fill="none" stroke={statusColor[status]} strokeWidth="14" strokeLinecap="round"
          strokeDasharray={`${c} 1000`} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: c * (1 - pct) }}
          transition={{ type: "spring", stiffness: 60, damping: 15 }} style={{ filter: `drop-shadow(0 0 8px ${statusColor[status]})` }} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span key={value} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-display text-5xl font-bold">{Math.round(value)}</motion.span>
        <span className="text-sm text-muted-foreground">{unit}</span>
        <span className="mt-1 text-xs uppercase tracking-widest" style={{ color: statusColor[status] }}>{label}</span>
      </div>
    </div>
  );
}
