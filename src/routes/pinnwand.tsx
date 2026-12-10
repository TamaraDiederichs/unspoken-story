import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useGame, type StationId } from "@/lib/game/store";
import { CinematicSequence } from "@/components/CinematicSequence";
import { GAME_DRONE, OUTRO_DRONE, playAmbientDrone } from "@/lib/audio";
import { useT, fmt } from "@/i18n/context";
import type { Translations } from "@/i18n/de";

const OUTRO_KEY = "auschwitz-biografie-outro-seen";

export const Route = createFileRoute("/pinnwand")({
  component: Pinnwand,
});

const STATION_IDS: StationId[] = ["antrag", "station1", "station2", "station3", "station4"];
type PinStation = Translations["pinnwand"]["stations"][number] & { id: StationId };

function usePinStations(): PinStation[] {
  const t = useT();
  return STATION_IDS.map((id, i) => ({ id, ...t.pinnwand.stations[i] }));
}

function Pinnwand() {
  const t = useT();
  const stations = usePinStations();
  const { solved, hasKey } = useGame();
  const [showOutro, setShowOutro] = useState(false);

  useEffect(() => {
    if (!solved.includes("station4")) return;
    try {
      if (!sessionStorage.getItem(OUTRO_KEY)) setShowOutro(true);
    } catch {
      setShowOutro(true);
    }
  }, [solved]);

  useEffect(() => {
    if (showOutro) return;
    const stop = playAmbientDrone(GAME_DRONE);
    return () => stop();
  }, [showOutro]);

  const dismissOutro = () => {
    try {
      sessionStorage.setItem(OUTRO_KEY, "1");
    } catch {}
    setShowOutro(false);
  };

  if (showOutro) {
    return (
      <CinematicSequence
        phrases={t.outro.phrases}
        onDone={dismissOutro}
        interval={2400}
        finalLabel={t.outro.skipLabel}
        drone={OUTRO_DRONE}
      />
    );
  }

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <nav className="mb-6 flex items-center justify-between text-xs uppercase tracking-widest text-muted-foreground">
          <Link to="/" className="hover:text-primary">{t.nav.attic}</Link>
          <span>{fmt(t.pinnwand.progressTemplate, { done: solved.length, total: stations.length })}</span>
        </nav>

        <header className="mb-8 text-center">
          <h1 className="font-display text-3xl text-primary md:text-4xl">{t.pinnwand.title}</h1>
          <p className="mt-2 text-sm italic text-muted-foreground">{t.pinnwand.subtitle}</p>
        </header>

        <div
          className="relative rounded-sm border border-border bg-[oklch(0.22_0.04_45)] p-6 md:p-10"
          style={{
            backgroundImage:
              "repeating-linear-gradient(45deg, oklch(0.2 0.04 45) 0 2px, transparent 2px 8px), repeating-linear-gradient(-45deg, oklch(0.2 0.04 45) 0 2px, transparent 2px 8px)",
            boxShadow: "inset 0 0 80px oklch(0 0 0 / 0.6)",
          }}
        >
          <ol className="relative grid gap-6 md:grid-cols-5">
            {stations.map((s, i) => {
              const isSolved = solved.includes(s.id);
              const prev = i === 0 ? null : stations[i - 1].id;
              let isUnlocked = isSolved || prev === null || solved.includes(prev);
              if (s.id === "station2" && !hasKey("truhe")) isUnlocked = isSolved;
              if (s.id === "station3" && !hasKey("ausweis")) isUnlocked = isSolved;

              return (
                <li
                  key={s.id}
                  className={`relative rounded-sm border p-4 transition-transform ${
                    isSolved
                      ? "paper -rotate-1 hover:rotate-0"
                      : isUnlocked
                      ? "border-primary/50 bg-card/70"
                      : "border-dashed border-border bg-card/40 opacity-60"
                  }`}
                  style={isSolved ? { transform: `rotate(${(i % 2 ? -2 : 2)}deg)` } : undefined}
                >
                  <span
                    className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full"
                    style={{
                      background: "radial-gradient(circle at 30% 30%, oklch(0.7 0.2 25), oklch(0.35 0.15 25))",
                      boxShadow: "0 2px 4px oklch(0 0 0 / 0.6)",
                    }}
                  />
                  {isUnlocked || isSolved ? (
                    <UnlockedCard station={s} index={i} isSolved={isSolved} />
                  ) : (
                    <LockedCard index={i} station={s} />
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-block rounded-sm border border-primary/60 px-6 py-2 font-display text-sm uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground"
          >
            {t.nav.keepSearching}
          </Link>
          <Link
            to="/truhe"
            className="inline-block rounded-sm border border-border px-6 py-2 font-display text-sm uppercase tracking-widest text-muted-foreground hover:border-primary/60 hover:text-primary"
          >
            {t.nav.toChest}
          </Link>
          <Link
            to="/dokument/antrag"
            className="inline-block rounded-sm border border-border px-6 py-2 font-display text-sm uppercase tracking-widest text-muted-foreground hover:border-primary/60 hover:text-primary"
          >
            {t.nav.toFiles}
          </Link>
        </div>
      </div>
    </main>
  );
}

function LockedCard({ index, station }: { index: number; station: PinStation }) {
  const t = useT();
  const L = t.pinnwand.locked;
  const hint =
    station.id === "station2"
      ? L.hintTruhe
      : station.id === "station3"
      ? L.hintAusweis
      : L.hintPrev;
  return (
    <>
      <p className="font-display text-xs uppercase tracking-widest text-muted-foreground">
        {fmt(L.chapterTemplate, { n: index + 1 })}
      </p>
      <h3 className="mt-1 font-display text-lg text-foreground/70">{L.hiddenTitle}</h3>
      <p className="mt-2 text-xs italic text-muted-foreground">{hint}</p>
    </>
  );
}

function UnlockedCard({ station: s, index, isSolved }: { station: PinStation; index: number; isSolved: boolean }) {
  const t = useT();
  if (s.id === "station1") return <MirjamRiddle index={index} isSolved={isSolved} station={s} />;
  if (s.id === "station2") return <TagebuchRiddle index={index} isSolved={isSolved} station={s} />;
  if (s.id === "station3") return <MeyRiddle index={index} isSolved={isSolved} station={s} />;
  if (s.id === "station4") return <WiedergutmachungChapter index={index} isSolved={isSolved} station={s} />;
  return (
    <>
      <p className="font-display text-xs uppercase tracking-widest text-primary/80">
        {fmt(t.pinnwand.locked.chapterTemplate, { n: index + 1 })} {isSolved ? t.pinnwand.genericSolvedSuffix : t.pinnwand.genericOpenSuffix}
      </p>
      <h3 className="mt-1 font-display text-lg text-foreground">{s.title}</h3>
      <p className="mt-2 text-xs italic text-muted-foreground">
        {isSolved ? s.summary : t.pinnwand.genericLater}
      </p>
    </>
  );
}

function normalize(s: string) {
  return s.toLowerCase().replace(/\s+/g, " ").trim();
}
function digitsOnly(s: string) {
  return s.replace(/\D/g, "");
}

function MirjamRiddle({ index, isSolved, station }: { index: number; isSolved: boolean; station: PinStation }) {
  const t = useT();
  const M = t.mirjam;
  const { solve, addClue, addKey } = useGame();
  const [val, setVal] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const guess = normalize(val);
    if (guess === "mirjam levin" || guess === "mirjam") {
      solve("station1");
      addClue("Mirjam Levin – Jakobs Geliebte. Frankfurt am Main, geb. 1920.");
      addClue("Ein Schlüssel fällt aus dem Umschlag – er passt zur Truhe auf dem Dachboden.");
      addKey("truhe");
      setErr(null);
    } else {
      setErr(M.wrong);
    }
  };

  if (isSolved) {
    return (
      <>
        <p className="font-display text-xs uppercase tracking-widest text-sepia">
          {station.year} · {station.place}
        </p>
        <h3 className="mt-1 font-display text-lg text-ink">{station.title}</h3>
        <p className="mt-1 text-xs italic text-sepia">{M.solvedPerson}</p>
        <p className="mt-2 text-sm leading-snug text-ink">{station.summary}</p>
        <Link
          to="/truhe"
          className="mt-3 inline-block w-full rounded-sm border border-ink/40 px-2 py-1 text-center text-xs uppercase tracking-widest text-ink hover:bg-ink hover:text-parchment"
        >
          {M.solvedButton}
        </Link>
      </>
    );
  }

  return (
    <div>
      <p className="font-display text-xs uppercase tracking-widest text-primary/80">
        {fmt(t.pinnwand.chapterRiddleTemplate, { n: index + 1 })}
      </p>
      <h3 className="mt-1 font-display text-base text-foreground">{M.heading}</h3>
      <p className="mt-2 text-xs leading-snug text-muted-foreground">{M.intro}</p>
      <p className="mt-2 select-none rounded-sm bg-background/60 px-2 py-1 text-center font-mono text-sm tracking-[0.25em] text-foreground">
        {M.fragment}
      </p>
      <form onSubmit={submit} className="mt-3 space-y-2">
        <input
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder={M.placeholder}
          className="w-full rounded-sm border border-border bg-background/80 px-2 py-1 text-sm text-foreground outline-none focus:border-primary"
        />
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-sm border border-primary/60 bg-primary/10 px-2 py-1 text-xs uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground">
            {M.submit}
          </button>
          <button type="button" onClick={() => setShowHint((v) => !v)} className="rounded-sm border border-border px-2 py-1 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary">
            {t.common.hint}
          </button>
        </div>
        {err && <p className="text-xs italic text-destructive">{err}</p>}
        {showHint && (
          <div className="space-y-1 rounded-sm border border-border bg-background/40 px-2 py-2 text-xs italic text-muted-foreground">
            <p>
              <span className="font-display not-italic text-primary/80">{M.hint.firstNameLabel}</span>
              {M.hint.firstNameText}
            </p>
            <p>
              <span className="font-display not-italic text-primary/80">{M.hint.lastNameLabel}</span>
              {M.hint.lastNameStart}
              <em>{M.hint.lastNameStem}</em>
              {M.hint.lastNameMid}
              <em>{M.hint.lastNamePrefix}</em>
              {M.hint.lastNameAnd}
              <em>{M.hint.lastNameSuffix}</em>
              {M.hint.lastNameEnd}
            </p>
            <p>
              <span className="font-display not-italic text-primary/80">{M.hint.patternLabel}</span>{" "}
              <span className="font-mono">{M.hint.patternText}</span>
              {M.hint.patternHint}
            </p>
          </div>
        )}
      </form>
    </div>
  );
}

function TagebuchRiddle({ index, isSolved, station }: { index: number; isSolved: boolean; station: PinStation }) {
  const t = useT();
  const T = t.tagebuch;
  const { solve, addClue, addKey } = useGame();
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const guess = normalize(val);
    if (guess === "herr mey" || guess === "mey" || guess === "h. mey" || guess === "h mey" || guess === "mr. mey" || guess === "mr mey") {
      solve("station2");
      addClue("Tagebucheintrag: Jakob fühlt sich allein, Mirjam fehlt; er versteht seine Eltern besser.");
      addClue("Der Nachbar Herr Mey hat Jakob heimlich versorgt – ein möglicher Anker.");
      addClue("Im Aktenkoffer liegt ein gefälschter Reisepass. Auf der Rückseite ist etwas notiert.");
      addKey("ausweis");
      setErr(null);
      setOpen(false);
    } else {
      setErr(T.wrong);
    }
  };

  if (isSolved) {
    return (
      <>
        <p className="font-display text-xs uppercase tracking-widest text-sepia">
          {station.year} · {station.place}
        </p>
        <h3 className="mt-1 font-display text-lg text-ink">{station.title}</h3>
        <p className="mt-1 text-xs italic text-sepia">{T.solvedPerson}</p>
        <p className="mt-2 text-sm leading-snug text-ink">{station.summary}</p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-3 w-full rounded-sm border border-ink/40 px-2 py-1 text-xs uppercase tracking-widest text-ink hover:bg-ink hover:text-parchment"
        >
          {T.reopen}
        </button>
        {open && <TagebuchDialog onClose={() => setOpen(false)} />}
      </>
    );
  }

  return (
    <div>
      <p className="font-display text-xs uppercase tracking-widest text-primary/80">
        {fmt(T.chapterLabel, { n: index + 1 })}
      </p>
      <h3 className="mt-1 font-display text-base text-foreground">{T.heading}</h3>
      <p className="mt-2 text-xs leading-snug text-muted-foreground">{T.intro}</p>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 w-full rounded-sm border border-primary/60 bg-primary/10 px-2 py-1 text-xs uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground"
      >
        {T.openButton}
      </button>
      <p className="mt-2 text-xs italic text-muted-foreground">{T.question}</p>
      <form onSubmit={submit} className="mt-2 space-y-2">
        <input
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder={T.placeholder}
          className="w-full rounded-sm border border-border bg-background/80 px-2 py-1 text-sm text-foreground outline-none focus:border-primary"
        />
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-sm border border-primary/60 bg-primary/10 px-2 py-1 text-xs uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground">
            {T.submit}
          </button>
          <button type="button" onClick={() => setShowHint((v) => !v)} className="rounded-sm border border-border px-2 py-1 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary">
            {t.common.hint}
          </button>
        </div>
        {err && <p className="text-xs italic text-destructive">{err}</p>}
        {showHint && (
          <p className="rounded-sm border border-border bg-background/40 px-2 py-2 text-xs italic text-muted-foreground">
            {T.hint}
          </p>
        )}
      </form>

      {open && <TagebuchDialog onClose={() => setOpen(false)} />}
    </div>
  );
}

function TagebuchDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const D = t.tagebuch.dialog;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-sm p-8 shadow-2xl"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.96 0.02 85) 0%, oklch(0.92 0.03 80) 100%)",
          color: "oklch(0.18 0.02 40)",
        }}
      >
        <div
          aria-hidden
          className="absolute -top-1 left-0 right-0 h-3"
          style={{
            background:
              "linear-gradient(to bottom, transparent, oklch(0.92 0.03 80))",
            clipPath:
              "polygon(0 60%, 4% 20%, 9% 80%, 14% 30%, 19% 70%, 25% 25%, 31% 75%, 38% 30%, 45% 80%, 52% 25%, 60% 70%, 68% 30%, 76% 75%, 84% 25%, 92% 70%, 100% 35%, 100% 100%, 0 100%)",
          }}
        />
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-sm border border-ink/40 px-2 py-0.5 text-xs uppercase tracking-widest text-ink hover:bg-ink hover:text-parchment"
        >
          {t.common.close}
        </button>

        <p className="text-right font-hand text-sm text-sepia">{D.torn}</p>
        <p className="mt-2 text-right font-display text-base text-ink">{D.place}</p>

        <article className="mt-6 space-y-4 font-serif text-[17px] leading-relaxed text-ink">
          <p>{D.p1}</p>
          <p>{D.p2}</p>
          <p>{D.p3}</p>
          <p>
            {D.p4Start}
            <span className="underline decoration-blood/60">{D.p4Underlined}</span>
            {D.p4End}
          </p>
          <p>{D.p5}</p>
          <p className="text-right">{D.sign}</p>
        </article>

        <div
          aria-hidden
          className="absolute -bottom-1 left-0 right-0 h-3"
          style={{
            background:
              "linear-gradient(to top, transparent, oklch(0.92 0.03 80))",
            clipPath:
              "polygon(0 0, 100% 0, 100% 65%, 92% 30%, 84% 75%, 76% 25%, 68% 70%, 60% 30%, 52% 75%, 45% 20%, 38% 70%, 31% 25%, 25% 75%, 19% 30%, 14% 70%, 9% 20%, 4% 80%, 0 40%)",
          }}
        />
      </div>
    </div>
  );
}

const MEY_PHONE_DIGITS = "040231719";

function MeyRiddle({ index, isSolved, station }: { index: number; isSolved: boolean; station: PinStation }) {
  const t = useT();
  const M = t.mey;
  const { solve, addClue, addKey } = useGame();
  const [val, setVal] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [callOpen, setCallOpen] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (digitsOnly(val) === MEY_PHONE_DIGITS) {
      solve("station3");
      addClue("Herr Mey · Tel. 040 / 23 17 19 – Kontakt zu Pfarrer Martin in Berlin.");
      addClue("Pfarrer Martin organisiert gefälschte Papiere und Schleuser für die Grenze.");
      addKey("mey");
      setErr(null);
      setCallOpen(true);
    } else {
      setErr(M.wrong);
    }
  };

  if (isSolved) {
    return (
      <>
        <p className="font-display text-xs uppercase tracking-widest text-sepia">
          {station.year} · {station.place}
        </p>
        <h3 className="mt-1 font-display text-lg text-ink">{station.title}</h3>
        <p className="mt-1 text-xs italic text-sepia">{M.solvedPhoneLabel}</p>
        <p className="mt-2 text-sm leading-snug text-ink">{station.summary}</p>
        <button
          type="button"
          onClick={() => setCallOpen(true)}
          className="mt-3 w-full rounded-sm border border-ink/40 px-2 py-1 text-xs uppercase tracking-widest text-ink hover:bg-ink hover:text-parchment"
        >
          {M.reopen}
        </button>
        {callOpen && <PhoneCallDialog onClose={() => setCallOpen(false)} />}
      </>
    );
  }

  return (
    <div>
      <p className="font-display text-xs uppercase tracking-widest text-primary/80">
        {fmt(t.pinnwand.chapterRiddleTemplate, { n: index + 1 })}
      </p>
      <h3 className="mt-1 font-display text-base text-foreground">{M.heading}</h3>
      <p className="mt-2 text-xs leading-snug text-muted-foreground">{M.intro}</p>
      <form onSubmit={submit} className="mt-3 space-y-2">
        <input
          type="tel"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder={M.placeholder}
          className="w-full rounded-sm border border-border bg-background/80 px-2 py-1 text-sm text-foreground outline-none focus:border-primary"
        />
        <div className="flex gap-2">
          <button type="submit" className="flex-1 rounded-sm border border-primary/60 bg-primary/10 px-2 py-1 text-xs uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground">
            {M.submit}
          </button>
          <button type="button" onClick={() => setHint((v) => !v)} className="rounded-sm border border-border px-2 py-1 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary">
            {t.common.hint}
          </button>
          <Link to="/dokument/antrag" className="rounded-sm border border-border px-2 py-1 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary">
            {M.files}
          </Link>
        </div>
        {err && <p className="text-xs italic text-destructive">{err}</p>}
        {hint && (
          <p className="text-xs italic text-muted-foreground">{M.hint}</p>
        )}
      </form>

      {callOpen && <PhoneCallDialog onClose={() => setCallOpen(false)} />}
    </div>
  );
}

function PhoneCallDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const P = t.mey.phone;
  const beats = P.beats;

  const [step, setStep] = useState(0);
  const isLast = step >= beats.length - 1;
  const current = beats[step];
  const next = () => (isLast ? onClose() : setStep((s) => s + 1));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-sm border border-primary/40 bg-[oklch(0.18_0.02_45)] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <div className="min-w-0">
            <p className="font-display text-[11px] uppercase tracking-[0.3em] text-primary/70">
              {fmt(P.titleTemplate, { step: step + 1, total: beats.length })}
            </p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 rounded-sm border border-primary/60 bg-primary/10 px-3 py-1.5 text-[11px] uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground"
          >
            {P.hangup}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          <Beat who={current.who as BeatWho} text={current.text} />
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-2.5">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="rounded-sm border border-border px-3 py-2 text-xs uppercase tracking-widest text-muted-foreground hover:border-primary/60 hover:text-primary disabled:opacity-30"
          >
            {t.common.back}
          </button>
          <button
            onClick={next}
            className="flex-1 rounded-sm border border-primary/60 bg-primary/10 px-4 py-2 text-xs uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground"
          >
            {isLast ? P.hangupFinal : t.common.next}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Kapitel 5: Wiedergutmachung ───────────────────────────────────────────
function WiedergutmachungChapter({
  index,
  isSolved,
  station,
}: {
  index: number;
  isSolved: boolean;
  station: PinStation;
}) {
  const t = useT();
  const W = t.wieder;
  const { solve, addClue } = useGame();
  const [archivOpen, setArchivOpen] = useState(false);
  const [archivSeen, setArchivSeen] = useState(false);
  const [gespraechOpen, setGespraechOpen] = useState(false);
  const [gespraechDone, setGespraechDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (isSolved) {
    return (
      <>
        <p className="font-display text-xs uppercase tracking-widest text-sepia">
          {station.year} · {station.place}
        </p>
        <h3 className="mt-1 font-display text-lg text-ink">{station.title}</h3>
        <p className="mt-1 text-xs italic text-sepia">{W.solved.person}</p>
        <p className="mt-2 text-sm leading-snug text-ink">{station.summary}</p>
        <div className="mt-3 rounded-sm border-2 border-double border-ink/50 bg-[oklch(0.92_0.04_80)] px-3 py-3 text-center">
          <p className="font-display text-[10px] uppercase tracking-[0.3em] text-sepia">
            {W.solved.leitsatzLabel}
          </p>
          <p className="mt-1 font-display text-base text-ink">{W.solved.leitsatz}</p>
        </div>
        <p className="mt-3 rounded-sm bg-primary/15 px-2 py-2 text-center font-display text-xs uppercase tracking-widest text-primary">
          {W.solved.done}
        </p>
        <p className="mt-2 text-[11px] italic leading-relaxed text-ink">{W.solved.afterword}</p>

        <div className="mt-3 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => setArchivOpen(true)}
            className="rounded-sm border border-ink/40 px-2 py-1 text-xs uppercase tracking-widest text-ink hover:bg-ink hover:text-parchment"
          >
            {W.solved.reopenArchiv}
          </button>
          <button
            type="button"
            onClick={() => setGespraechOpen(true)}
            className="rounded-sm border border-ink/40 px-2 py-1 text-xs uppercase tracking-widest text-ink hover:bg-ink hover:text-parchment"
          >
            {W.solved.reopenOpa}
          </button>
        </div>
        {archivOpen && <ArchivDialog onClose={() => setArchivOpen(false)} />}
        {gespraechOpen && (
          <OpaDialog onClose={() => setGespraechOpen(false)} onFinish={() => {}} />
        )}
      </>
    );
  }

  return (
    <div>
      <p className="font-display text-xs uppercase tracking-widest text-primary/80">
        {fmt(W.chapterLabel, { n: index + 1 })}
      </p>
      <h3 className="mt-1 font-display text-base text-foreground">{W.heading}</h3>
      <p className="mt-2 text-xs leading-snug text-muted-foreground">{W.intro}</p>

      <div className="mt-3 flex flex-col gap-1">
        <button
          type="button"
          onClick={() => {
            setArchivOpen(true);
            setArchivSeen(true);
          }}
          className="rounded-sm border border-primary/60 bg-primary/10 px-2 py-1 text-xs uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground"
        >
          {W.btnArchiv}
        </button>
        <button
          type="button"
          disabled={!archivSeen}
          onClick={() => setGespraechOpen(true)}
          className="rounded-sm border border-primary/60 bg-primary/10 px-2 py-1 text-xs uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-40"
        >
          {W.btnOpa}
        </button>
      </div>

      <div className="mt-4">
        <p className="text-xs italic text-muted-foreground">{W.puzzleIntro}</p>

        <LeitsatzPuzzle
          disabled={!gespraechDone}
          onSolved={() => {
            solve("station4");
            addClue("Pfarrer Martin – verstorben 1971. Keine Auskunft mehr möglich.");
            addClue("Opa Jakob hat den Antrag nie eingereicht: „Wiedergutmachung macht nichts gut.“");
            addClue("Opas Vermächtnis: „Erinnert euch an ihre Namen.“");
            setErr(null);
          }}
          onWrong={() => setErr(W.wrong)}
        />
        {err && <p className="mt-2 text-xs italic text-destructive">{err}</p>}
      </div>

      {archivOpen && <ArchivDialog onClose={() => setArchivOpen(false)} />}
      {gespraechOpen && (
        <OpaDialog
          onClose={() => setGespraechOpen(false)}
          onFinish={() => setGespraechDone(true)}
        />
      )}
    </div>
  );
}

function ArchivDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const A = t.wieder.archiv;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="paper relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-sm p-8 font-serif text-ink shadow-2xl"
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 rounded-sm border border-ink/40 px-2 py-0.5 text-xs uppercase tracking-widest text-ink hover:bg-ink hover:text-parchment"
        >
          {t.common.close}
        </button>

        <p className="text-xs uppercase tracking-[0.3em] text-sepia">{A.office}</p>
        <h3 className="mt-1 font-display text-xl text-ink">{A.title}</h3>
        <p className="mt-1 text-xs italic text-sepia">{A.received}</p>

        <article className="mt-5 space-y-3 text-sm leading-relaxed text-ink">
          <p>{A.salutation}</p>
          <p>
            {A.p1Start}
            <strong>{A.p1Name}</strong>
            {A.p1Mid}
            <strong>{A.p1Date}</strong>
            {A.p1End}
          </p>
          <p>
            {A.p2Start}
            <em>{A.p2Em}</em>
            {A.p2End}
          </p>
          <p>
            {A.p3Start}
            <strong>{A.p3Name}</strong>
            {A.p3End}
          </p>
          <p className="text-right italic text-sepia">{A.signature}</p>
        </article>

        <p className="mt-6 border-t border-ink/20 pt-3 text-xs italic text-sepia">{A.footer}</p>
      </div>
    </div>
  );
}

function OpaDialog({
  onClose,
  onFinish,
}: {
  onClose: () => void;
  onFinish: () => void;
}) {
  const t = useT();
  const O = t.wieder.opaDialog;
  const beats = O.beats;

  const [step, setStep] = useState(0);
  const isLast = step >= beats.length - 1;
  const current = beats[step];

  const next = () => {
    if (isLast) {
      onFinish();
      onClose();
    } else {
      setStep((s) => s + 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-sm border border-primary/40 bg-[oklch(0.18_0.02_45)] shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <p className="font-display text-[11px] uppercase tracking-[0.3em] text-primary/70">
            {fmt(O.titleTemplate, { step: step + 1, total: beats.length })}
          </p>
          <button
            onClick={onClose}
            className="shrink-0 rounded-sm border border-primary/60 bg-primary/10 px-3 py-1.5 text-[11px] uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground"
          >
            {O.close}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6">
          <Beat who={current.who as BeatWho} text={current.text} />
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-2.5">
          <button
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            className="rounded-sm border border-border px-3 py-2 text-xs uppercase tracking-widest text-muted-foreground hover:border-primary/60 hover:text-primary disabled:opacity-30"
          >
            {t.common.back}
          </button>
          <button
            onClick={next}
            className="flex-1 rounded-sm border border-primary/60 bg-primary/10 px-4 py-2 text-xs uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground"
          >
            {isLast ? O.finish : t.common.next}
          </button>
        </div>
      </div>
    </div>
  );
}

type BeatWho = "Du" | "Opa" | "Mey" | "Regie";

function Beat({ who, text }: { who: BeatWho; text: string }) {
  const t = useT();
  if (who === "Regie") {
    return (
      <p className="text-center text-xs italic leading-relaxed text-muted-foreground">{text}</p>
    );
  }
  const isNarrator = who === "Opa" || who === "Mey";
  const label =
    who === "Opa"
      ? t.wieder.opaDialog.speakerOpa
      : who === "Mey"
      ? t.mey.phone.speakerMey
      : t.mey.phone.speakerYou;
  return (
    <div
      className={`rounded-sm border-l-2 px-4 py-3 ${
        isNarrator
          ? "border-primary/60 bg-primary/5 text-foreground"
          : "border-border bg-background/40 text-muted-foreground"
      }`}
    >
      <p className="text-[10px] uppercase tracking-[0.25em] text-primary/70">{label}</p>
      <p className="mt-2 font-serif text-base leading-relaxed">{text}</p>
    </div>
  );
}

// ─── Leitsatz-Puzzle ─────────────────────────────────────────────────────
function shuffleWords(words: string[]): string[] {
  const a = [...words];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  if (a.join(" ") === words.join(" ")) {
    [a[0], a[1]] = [a[1], a[0]];
  }
  return a;
}

function normalizeLeitsatz(s: string) {
  return s
    .toLowerCase()
    .replace(/[.,!?„""'»«]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function LeitsatzPuzzle({
  disabled,
  onSolved,
  onWrong,
}: {
  disabled: boolean;
  onSolved: () => void;
  onWrong: () => void;
}) {
  const t = useT();
  const P = t.wieder.puzzle;
  const [bank] = useState<string[]>(() => shuffleWords([...P.target]));
  const [val, setVal] = useState("");
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || solved) return;
    if (normalizeLeitsatz(val) === normalizeLeitsatz(P.sentence)) {
      setSolved(true);
      onSolved();
    } else {
      onWrong();
    }
  };

  return (
    <form
      onSubmit={submit}
      className={`mt-3 space-y-3 ${disabled ? "opacity-50" : ""}`}
    >
      <div className="rounded-sm border border-border bg-background/30 p-2">
        <p className="mb-1 text-[10px] uppercase tracking-widest text-muted-foreground">
          {P.bankLabel}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {bank.map((w, i) => (
            <span
              key={`b-${i}-${w}`}
              className="select-text rounded-sm border border-border bg-card/70 px-2 py-1 font-mono text-sm text-foreground"
            >
              {w}
            </span>
          ))}
        </div>
      </div>

      <input
        type="text"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        disabled={disabled || solved}
        placeholder={P.placeholder}
        className="w-full rounded-sm border border-border bg-background/80 px-2 py-1.5 text-sm text-foreground outline-none focus:border-primary disabled:opacity-50"
      />

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={disabled || solved || val.trim().length === 0}
          className="flex-1 rounded-sm border border-primary/60 bg-primary/10 px-2 py-1 text-xs uppercase tracking-widest text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-40"
        >
          {solved ? P.accepted : P.accept}
        </button>
        <button
          type="button"
          onClick={() => setShowHint((v) => !v)}
          disabled={disabled}
          className="rounded-sm border border-border px-2 py-1 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary disabled:opacity-40"
        >
          {t.common.hint}
        </button>
      </div>

      {showHint && (
        <p className="rounded-sm border border-border bg-background/40 px-2 py-2 text-xs italic text-muted-foreground">
          {P.hint}
        </p>
      )}
    </form>
  );
}
