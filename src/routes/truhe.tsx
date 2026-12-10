import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { useGame } from "@/lib/game/store";
import { playKeyUnlock } from "@/lib/audio";
import { useT } from "@/i18n/context";

export const Route = createFileRoute("/truhe")({
  component: TruhePage,
});

function TruhePage() {
  const t = useT();
  const { hasKey } = useGame();
  const unlocked = hasKey("truhe");

  useEffect(() => {
    if (!unlocked) return;
    const KEY = "auschwitz-biografie-truhe-sfx";
    try {
      if (sessionStorage.getItem(KEY)) return;
      sessionStorage.setItem(KEY, "1");
    } catch {}
    playKeyUnlock();
  }, [unlocked]);

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <nav className="mb-6 flex items-center justify-between text-xs uppercase tracking-widest text-muted-foreground">
          <Link to="/" className="hover:text-primary">{t.nav.attic}</Link>
          <Link to="/pinnwand" className="hover:text-primary">{t.nav.pinnwand}</Link>
        </nav>

        <header className="mb-8 text-center">
          <h1 className="font-display text-3xl text-primary md:text-4xl">
            {unlocked ? t.truhe.titleOpen : t.truhe.titleLocked}
          </h1>
          <p className="mt-2 text-sm italic text-muted-foreground">
            {unlocked ? t.truhe.subtitleOpen : t.truhe.subtitleLocked}
          </p>
        </header>

        {!unlocked ? (
          <div className="mx-auto max-w-md rounded-sm border border-border bg-card/60 p-8 text-center">
            <div className="mb-4 text-6xl">🔒</div>
            <p className="text-sm text-muted-foreground">
              {t.truhe.lockedBodyStart}
              <Link to="/pinnwand" className="text-primary underline">{t.truhe.lockedBodyLink}</Link>
              {t.truhe.lockedBodyEnd}
            </p>
          </div>
        ) : (
          <Letter />
        )}
      </div>
    </main>
  );
}

function Letter() {
  const t = useT();
  const L = t.truhe.letter;
  return (
    <article
      className="paper relative mx-auto max-w-2xl rounded-sm p-8 md:p-12"
      style={{ transform: "rotate(-0.4deg)" }}
    >
      <div className="mb-4 border-b border-ink/20 pb-3 text-center">
        <p className="font-display text-xs uppercase tracking-widest text-sepia">
          {L.header}
        </p>
        <p className="mt-1 font-hand text-xs text-ink/70">{L.note}</p>
      </div>

      <div className="font-hand text-lg leading-relaxed text-ink md:text-xl">
        <p className="mb-3">{L.salutation}</p>
        <p className="mb-3">{L.p1}</p>
        <p className="mb-3">
          {L.p2Start}
          <span className="line-through">{L.p2Strike}</span>
          {L.p2End}
        </p>
        <p className="mb-3">{L.p3}</p>
        <p className="mb-3">{L.p4}</p>
        <p className="mb-3">{L.p5}</p>
        <p className="mb-3">{L.p6}</p>
        <p className="mt-6">{L.signature}</p>
        <p className="mt-1 text-sm italic text-sepia">{L.birth}</p>
      </div>

      <div className="mt-6 border-t border-ink/20 pt-3 text-center font-hand text-xs text-ink/60">
        {L.footer}
      </div>
    </article>
  );
}
