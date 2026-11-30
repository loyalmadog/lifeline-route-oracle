import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import logo from "@/assets/vitaltech_logo.png.asset.json";

const links = [
  { to: "/", label: "Accueil" },
  { to: "/questionnaire", label: "Questionnaire" },
  { to: "/analyse", label: "Analyse" },
  { to: "/a-propos", label: "À propos" },
] as const;

function Particles() {
  const dots = Array.from({ length: 36 }, (_, i) => ({
    left: (i * 37) % 100, top: (i * 61) % 100, d: 6 + (i % 7), s: 1 + (i % 3),
  }));
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-40" />
      <div className="absolute -left-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -bottom-40 -right-40 h-[32rem] w-[32rem] rounded-full bg-accent/20 blur-3xl" />
      {dots.map((p, i) => (
        <span key={i} className="particle absolute rounded-full bg-accent"
          style={{ left: `${p.left}%`, top: `${p.top}%`, width: p.s * 2, height: p.s * 2, animationDuration: `${p.d}s`, animationDelay: `${i % 5}s` }} />
      ))}
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative min-h-screen">
      <Particles />
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-3">
            <span className="rounded-lg bg-foreground p-1 shadow-glow"><img src={logo.url} alt="Logo VITAL TECH" className="h-9 w-auto" /></span>
            <span className="font-display text-lg font-bold tracking-wider">VITAL<span className="text-accent">TECH</span></span>
          </Link>
          <nav className="hidden gap-1 md:flex">
            {links.map((l) => (
              <Link key={l.to} to={l.to} activeOptions={{ exact: true }}
                className="rounded-full px-4 py-2 text-sm text-muted-foreground transition hover:text-foreground"
                activeProps={{ className: "bg-primary/15 text-foreground shadow-glow" }}>{l.label}</Link>
            ))}
          </nav>
          <button className="md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
        {open && (
          <nav className="flex flex-col gap-1 border-t border-border/60 px-4 py-3 md:hidden">
            {links.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-muted-foreground"
                activeOptions={{ exact: true }} activeProps={{ className: "bg-primary/15 text-foreground" }}>{l.label}</Link>
            ))}
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>
      <footer className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        VITAL TECH · Groupe 1 — La technologie au service de l'urgence vitale.
      </footer>
    </div>
  );
}
