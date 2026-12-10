import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useGame } from "@/lib/game/store";
import { useT } from "@/i18n/context";
import type { Translations } from "@/i18n/de";

export const Route = createFileRoute("/dokument/antrag")({
  component: AntragDoc,
});

const SOLUTION = "1919";

function AntragDoc() {
  const t = useT();
  const A = t.antrag;
  const { solve, addClue, solved, hasKey } = useGame();
  const navigate = useNavigate();
  const alreadySolved = solved.includes("antrag");
  const [val, setVal] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(alreadySolved);
  const ausweisVisible = hasKey("ausweis");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (val.trim() === SOLUTION) {
      solve("antrag");
      addClue("Jakob Ahrends, * 14. April 1919, Frankfurt am Main.");
      addClue("Antragsdatum: Hamburg, 12. November 1958.");
      addClue("Drei Namen sind im Dokument unleserlich – sie müssen anderswo gefunden werden.");
      setDone(true);
      setErr(null);
    } else {
      setErr(A.riddle.wrong);
    }
  };

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <nav className="mb-6 flex items-center justify-between text-xs uppercase tracking-widest text-muted-foreground">
          <Link to="/" className="hover:text-primary">{t.nav.attic}</Link>
          <Link to="/pinnwand" className="hover:text-primary">{t.nav.pinnwand}</Link>
        </nav>

        <article className="paper relative rounded-sm p-8 md:p-12 font-serif">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply"
            style={{
              backgroundImage:
                "radial-gradient(ellipse at 15% 20%, oklch(0.55 0.08 60 / 0.35), transparent 40%), radial-gradient(ellipse at 85% 70%, oklch(0.45 0.1 40 / 0.3), transparent 45%), radial-gradient(circle at 60% 40%, oklch(0.4 0.08 30 / 0.25), transparent 30%)",
            }}
          />

          <header className="relative border-b-2 border-double border-ink/40 pb-4 text-center">
            <p className="text-[10px] uppercase tracking-[0.3em] text-sepia">{A.officeHeader}</p>
            <h1 className="font-display text-2xl md:text-3xl text-ink">{A.title}</h1>
            <p className="text-xs italic text-sepia">{A.subtitle}</p>
            <span className="stamp mt-3">{A.stamp}</span>
          </header>

          <section className="relative mt-6 space-y-3 text-sm leading-relaxed text-ink md:text-base">
            <h2 className="font-display text-xs uppercase tracking-widest text-sepia">
              {A.section1}
            </h2>
            <Row
              label={A.rows.name}
              value={<>{A.rows.nameValueStart}<em className="text-sepia">{A.rows.nameValueEm}</em></>}
            />
            <Row
              label={A.rows.birth}
              value={
                <>
                  {A.rows.birthYearPrefix}<Redact reveal="19" title={A.redactTitles.inkBleed} />{A.rows.birthPlaceMid}
                  <Redact reveal="F___kf__t a_ M__n" title={A.redactTitles.waterDamage} />
                </>
              }
            />
            <Row label={A.rows.familyStatus} value={A.rows.familyStatusValue} />
            <Row label={A.rows.residence} value={A.rows.residenceValue} />
          </section>

          <section className="relative mt-6 space-y-2 text-sm text-ink md:text-base">
            <h2 className="font-display text-xs uppercase tracking-widest text-sepia">{A.section2}</h2>
            <ul className="space-y-1">
              <li>[<span className="ink">×</span>] {A.reasons.race}</li>
              <li>[ ] {A.reasons.political}</li>
              <li>[ ] {A.reasons.religion}</li>
            </ul>
          </section>

          <section className="relative mt-6 space-y-4 text-sm leading-relaxed text-ink md:text-base">
            <h2 className="font-display text-xs uppercase tracking-widest text-sepia">{A.section3}</h2>
            <p className="text-[11px] italic text-sepia">{A.section3Note}</p>

            <Station
              yearPrefix={A.yearPrefix}
              year={A.stations.s1938.year}
              kind={A.stations.s1938.kind}
              desc={A.stations.s1938.desc}
              witnessLabel={A.witnessLabel}
              witness={
                <>
                  {A.stations.s1938.witnessStart}
                  <Redact reveal="M__" title={A.redactTitles.inkSmudged} />
                  {A.stations.s1938.witnessMid}
                </>
              }
            />

            <Station
              yearPrefix={A.yearPrefix}
              year={A.stations.s1941.year}
              kind={A.stations.s1941.kind}
              desc={A.stations.s1941.desc}
              witnessLabel={A.witnessLabel}
              witness={
                <>
                  {A.stations.s1941.witnessStart}
                  <Redact reveal="M_r__n" title={A.redactTitles.inkRun} />
                  {A.stations.s1941.witnessMid}
                  <Redact reveal="K___s B___er" title={A.redactTitles.waterDamage} />
                  {A.stations.s1941.witnessEnd}
                </>
              }
            />

            <Station
              yearPrefix={A.yearPrefix}
              year={A.stations.s1942.year}
              kind={A.stations.s1942.kind}
              desc={A.stations.s1942.desc}
              witnessLabel={A.witnessLabel}
              extra={
                <>
                  {A.stations.s1942.extraStart}
                  <Redact reveal="M_rj_m L__in" title={A.redactTitles.inkBlot} />
                  {A.stations.s1942.extraEnd}
                </>
              }
              witness={<>{A.stations.s1942.witness}</>}
            />
          </section>

          <section className="relative mt-6 space-y-1 text-sm text-ink md:text-base">
            <h2 className="font-display text-xs uppercase tracking-widest text-sepia">{A.section4}</h2>
            <ul className="space-y-1">
              <li>[<span className="ink">×</span>] {A.benefits.pension}</li>
              <li>[<span className="ink">×</span>] {A.benefits.lump}</li>
              <li>[ ] {A.benefits.cash}</li>
            </ul>
          </section>

          <section className="relative mt-6 rounded-sm bg-ink/5 p-4 text-sm leading-relaxed text-ink">
            <p className="font-display text-xs uppercase tracking-widest text-sepia">
              {A.declaration.label}
            </p>
            <p className="ink mt-2 text-lg md:text-xl">
              {A.declaration.textStart}
              <u>{A.declaration.textYear}</u>
              {A.declaration.textEnd}
            </p>
            <p className="mt-3 flex items-center justify-between text-xs text-sepia">
              <span>{A.declaration.placeDate}</span>
              <span className="font-hand text-xl text-ink">{A.declaration.signature}</span>
            </p>
          </section>

          <section className="relative mt-6 border-t border-ink/30 pt-4">
            {done ? (
              <div className="space-y-3 text-center">
                <p className="font-display text-lg text-blood">{A.solved.headline}</p>
                <p className="ink text-xl">{A.solved.identity}</p>
                <p className="text-sm text-sepia">{A.solved.note}</p>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => navigate({ to: "/pinnwand" })}
                    className="rounded-sm bg-ink px-5 py-2 font-display text-sm uppercase tracking-widest text-parchment transition hover:bg-blood"
                  >
                    {t.nav.toPinboard}
                  </button>
                  <Link
                    to="/"
                    className="rounded-sm border border-ink/40 px-5 py-2 font-display text-sm uppercase tracking-widest text-ink hover:bg-ink/5"
                  >
                    {t.nav.keepSearching}
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={submit} className="space-y-3">
                <label className="block text-xs uppercase tracking-widest text-sepia">
                  {A.riddle.prompt}
                  <span className="ml-2 normal-case italic">{A.riddle.hint}</span>
                </label>
                <div className="flex gap-2">
                  <input
                    value={val}
                    onChange={(e) => setVal(e.target.value)}
                    maxLength={4}
                    inputMode="numeric"
                    placeholder={A.riddle.placeholder}
                    className="w-32 rounded-sm border-2 border-ink/40 bg-parchment px-3 py-2 text-center font-display text-xl text-ink outline-none focus:border-blood"
                  />
                  <button
                    type="submit"
                    className="rounded-sm bg-ink px-5 py-2 font-display text-sm uppercase tracking-widest text-parchment transition hover:bg-blood"
                  >
                    {A.riddle.submit}
                  </button>
                </div>
                {err && <p className="text-sm text-blood">{err}</p>}
              </form>
            )}
          </section>
        </article>

        {ausweisVisible && <FakePass pass={A.pass} />}
      </div>
    </main>
  );
}

function FakePass({ pass }: { pass: Translations["antrag"]["pass"] }) {
  return (
    <section className="mt-10">
      <p className="mb-3 text-center text-xs uppercase tracking-[0.3em] text-muted-foreground">
        {pass.badge}
      </p>
      <div className="mx-auto grid max-w-3xl gap-4 md:grid-cols-2">
        <div
          className="relative rounded-sm border border-ink/40 p-5 font-serif text-ink shadow-xl"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.78 0.05 90), oklch(0.7 0.06 70))",
            transform: "rotate(-1.5deg)",
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.25em] text-sepia">
            {pass.countryHeader}
          </p>
          <h3 className="font-display text-lg text-ink">{pass.title}</h3>
          <div className="mt-3 grid grid-cols-[80px_1fr] gap-2 text-sm">
            <span className="text-xs uppercase tracking-wider text-sepia">{pass.fields.name}</span>
            <span className="font-hand text-base">{pass.fields.nameValue}</span>
            <span className="text-xs uppercase tracking-wider text-sepia">{pass.fields.born}</span>
            <span className="font-hand text-base">{pass.fields.bornValue}</span>
            <span className="text-xs uppercase tracking-wider text-sepia">{pass.fields.profession}</span>
            <span className="font-hand text-base">{pass.fields.professionValue}</span>
            <span className="text-xs uppercase tracking-wider text-sepia">{pass.fields.residence}</span>
            <span className="font-hand text-base">{pass.fields.residenceValue}</span>
            <span className="text-xs uppercase tracking-wider text-sepia">{pass.fields.passNo}</span>
            <span className="font-hand text-base tracking-widest">{pass.fields.passNoValue}</span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <span
              className="inline-block rounded-sm border-2 border-blood/70 px-2 py-1 font-display text-[10px] uppercase tracking-widest text-blood"
              style={{ transform: "rotate(-8deg)" }}
            >
              {pass.validity}
            </span>
            <span className="font-hand text-sm text-sepia">{pass.photoNote}</span>
          </div>
        </div>

        <div
          className="relative rounded-sm border border-ink/40 p-5 font-serif text-ink shadow-xl"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.72 0.04 85), oklch(0.66 0.05 75))",
            transform: "rotate(1.2deg)",
          }}
        >
          <p className="text-[10px] uppercase tracking-[0.25em] text-sepia">{pass.backHeader}</p>
          <div className="mt-3 space-y-1 text-xs leading-snug text-ink/80">
            <p>{pass.backLine1}</p>
            <p>{pass.backLine2}</p>
            <p>{pass.backLine3}</p>
          </div>

          <div className="mt-6 inline-block" style={{ transform: "rotate(-3deg)" }}>
            <p className="font-hand text-base leading-tight text-[oklch(0.3_0.02_60)]">
              {pass.pencilName}
            </p>
            <p className="font-hand text-xl leading-tight text-[oklch(0.25_0.02_60)] tracking-widest">
              {pass.pencilPhone}
            </p>
            <p className="font-hand text-[11px] italic text-[oklch(0.35_0.02_60)]">
              {pass.pencilNote}
            </p>
          </div>

          <p className="mt-6 text-[10px] italic text-sepia">{pass.pencilCaption}</p>
        </div>
      </div>
    </section>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-dashed border-ink/20 pb-2 md:grid-cols-[1fr_2fr] md:gap-4">
      <span className="text-xs uppercase tracking-wider text-sepia">{label}</span>
      <span className="ink text-lg md:text-xl">{value}</span>
    </div>
  );
}

function Station({
  yearPrefix, year, kind, desc, witness, witnessLabel, extra,
}: {
  yearPrefix: string;
  year: string;
  kind: string;
  desc: string;
  witness: React.ReactNode;
  witnessLabel: string;
  extra?: React.ReactNode;
}) {
  return (
    <div className="rounded-sm border border-ink/20 bg-parchment/40 p-3">
      <div className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-display text-lg text-blood">{yearPrefix}{year}</span>
        <span className="text-xs uppercase tracking-widest text-sepia">{kind}</span>
      </div>
      <p className="mt-1 text-sm leading-snug text-ink">{desc}</p>
      {extra && <p className="mt-1 text-sm leading-snug text-ink">{extra}</p>}
      <p className="mt-2 text-xs italic text-sepia">
        {witnessLabel} <span className="not-italic text-ink">{witness}</span>
      </p>
    </div>
  );
}

function Redact({ reveal, title }: { reveal: string; title?: string }) {
  return (
    <span
      title={title}
      className="relative inline-block whitespace-nowrap font-hand text-[1.05em] text-ink"
      style={{ textDecoration: "none" }}
    >
      <span className="relative z-10 tracking-wider">{reveal}</span>
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-x-1 -inset-y-0.5 z-20 rounded-[40%] opacity-80 transition-opacity duration-500 hover:opacity-50"
        style={{
          background:
            "radial-gradient(ellipse at 30% 50%, oklch(0.18 0.05 40 / 0.85), oklch(0.22 0.06 35 / 0.55) 60%, transparent 80%)",
          filter: "blur(0.3px)",
          mixBlendMode: "multiply",
        }}
      />
    </span>
  );
}
