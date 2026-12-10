import { useEffect, useState } from "react";
import { playAmbientDrone, type DroneOptions } from "@/lib/audio";

interface Props {
  phrases: string[];
  onDone: () => void;
  /** ms per phrase */
  interval?: number;
  finalLabel?: string;
  /** Optional ambient drone, der die Sequenz begleitet. */
  drone?: DroneOptions;
}

/**
 * Vollbild-Sequenz, die Wort- und Leitsatz-Karten nacheinander einblendet.
 * Nutzt für Intro & Outro denselben filmischen Stil.
 */
export function CinematicSequence({
  phrases,
  onDone,
  interval = 2200,
  finalLabel = "Überspringen",
  drone,
}: Props) {
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!drone) return;
    const stop = playAmbientDrone(drone);
    return () => stop();
  }, [drone]);

  useEffect(() => {
    if (i >= phrases.length) {
      const t = setTimeout(onDone, 800);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setI((v) => v + 1), interval);
    return () => clearTimeout(t);
  }, [i, phrases.length, interval, onDone]);

  const current = phrases[i];
  const done = i >= phrases.length;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black px-6 text-center">
      <div className="dust pointer-events-none absolute inset-0 opacity-60" />
      <div
        key={i}
        className="relative max-w-2xl animate-in fade-in duration-1000"
      >
        {!done ? (
          <p className="font-display text-2xl leading-relaxed text-primary md:text-4xl">
            {current}
          </p>
        ) : (
          <p className="font-display text-xl text-muted-foreground md:text-2xl">
            …
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onDone}
        className="absolute bottom-8 right-8 rounded-sm border border-border/60 bg-card/40 px-4 py-2 font-display text-[10px] uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary/60 hover:text-primary"
      >
        {finalLabel} →
      </button>
    </div>
  );
}
