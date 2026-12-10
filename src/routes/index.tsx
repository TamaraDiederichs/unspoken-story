import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import attic from "@/assets/attic.jpg";
import { useGame } from "@/lib/game/store";
import { CinematicSequence } from "@/components/CinematicSequence";
import { INTRO_DRONE } from "@/lib/audio";
import { useT, fmt } from "@/i18n/context";

const INTRO_KEY = "auschwitz-biografie-intro-seen";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const t = useT();
  const { solved, hasKey, reset } = useGame();
  const started = solved.length > 0;
  const truheOffen = hasKey("truhe");
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    try {
      if (!sessionStorage.getItem(INTRO_KEY)) setShowIntro(true);
    } catch {
      setShowIntro(true);
    }
  }, []);

  const dismissIntro = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, "1");
    } catch {}
    setShowIntro(false);
  };

  const handleRestart = () => {
    const ok = window.confirm(t.home.restartConfirm);
    if (!ok) return;
    reset();
    try {
      localStorage.removeItem("auschwitz-biografie-spiel-v1");
    } catch {}
    window.location.reload();
  };

  if (showIntro) {
    return (
      <CinematicSequence
        phrases={t.intro.phrases}
        onDone={dismissIntro}
        finalLabel={t.intro.skip}
        drone={INTRO_DRONE}
      />
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={attic}
          alt={t.home.atticAlt}
          width={1920}
          height={1080}
          className="h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/30 to-background" />
      </div>

      <div className="dust absolute inset-0" />

      <section className="relative z-10 mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-between px-6 py-10 text-center">
        <header className="mt-6">
          <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
            {t.home.eyebrow}
          </p>
          <h1 className="mt-4 text-4xl text-primary flicker md:text-6xl">
            {t.home.title}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm italic text-muted-foreground md:text-base">
            {t.home.subtitle}
          </p>
        </header>

        <div className="relative my-12 grid w-full gap-6 md:grid-cols-3">
          <Hotspot
            to="/dokument/antrag"
            label={t.home.hotspot.files.label}
            hint={t.home.hotspot.files.hint}
            actionLabel={t.home.hotspot.examine}
            primary
          />
          <Hotspot
            to="/pinnwand"
            label={t.home.hotspot.pinboard.label}
            hint={fmt(t.home.hotspot.pinboard.hintTemplate, { count: solved.length })}
            actionLabel={t.home.hotspot.view}
          />
          <Hotspot
            to="/truhe"
            label={truheOffen ? t.home.hotspot.chestOpen.label : t.home.hotspot.chestLocked.label}
            hint={truheOffen ? t.home.hotspot.chestOpen.hint : t.home.hotspot.chestLocked.hint}
            actionLabel={t.home.hotspot.view}
            lockedLabel={t.home.hotspot.locked}
            disabled={!truheOffen}
          />
        </div>

        <div className="mb-6 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={handleRestart}
            className="rounded-sm border border-border/70 bg-card/40 px-4 py-2 font-display text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:border-destructive/60 hover:text-destructive"
          >
            {t.home.restart}
          </button>
          {started && (
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground/70">
              {t.home.restartHint}
            </p>
          )}
        </div>

        <footer className="mb-4 max-w-2xl text-xs leading-relaxed text-muted-foreground/80">
          {t.home.footer}
          {started && (
            <span className="mt-3 block text-primary/80">{t.home.autosave}</span>
          )}
        </footer>
      </section>
    </main>
  );
}

function Hotspot({
  to, label, hint, actionLabel, primary, disabled, lockedLabel,
}: {
  to: string;
  label: string;
  hint: string;
  actionLabel: string;
  primary?: boolean;
  disabled?: boolean;
  lockedLabel?: string;
}) {
  const base =
    "group relative block rounded-sm border bg-card/70 p-6 text-left backdrop-blur-sm transition-all";
  if (disabled) {
    return (
      <div className={`${base} cursor-not-allowed border-border/50 opacity-50`}>
        <p className="font-display text-xs uppercase tracking-widest text-muted-foreground">
          {lockedLabel}
        </p>
        <p className="mt-2 text-lg text-foreground">{label}</p>
        <p className="mt-1 text-sm italic text-muted-foreground">{hint}</p>
      </div>
    );
  }
  return (
    <Link
      to={to}
      className={`${base} ${primary ? "border-primary/60 lantern-glow hover:bg-card" : "border-border hover:border-primary/40"}`}
    >
      <p className="font-display text-xs uppercase tracking-widest text-primary/80">
        {actionLabel}
      </p>
      <p className="mt-2 text-lg text-foreground">{label}</p>
      <p className="mt-1 text-sm italic text-muted-foreground">{hint}</p>
    </Link>
  );
}
