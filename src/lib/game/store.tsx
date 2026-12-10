import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type StationId = "antrag" | "station1" | "station2" | "station3" | "station4";
export type KeyId = "truhe" | "ausweis" | "mey";

export interface GameState {
  solved: StationId[];
  clues: string[];
  keys: KeyId[];
}

interface GameContextValue extends GameState {
  solve: (id: StationId) => void;
  addClue: (clue: string) => void;
  addKey: (key: KeyId) => void;
  hasKey: (key: KeyId) => boolean;
  reset: () => void;
}

const STORAGE_KEY = "auschwitz-biografie-spiel-v1";
const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>({ solved: [], clues: [], keys: [] });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setState({ solved: parsed.solved ?? [], clues: parsed.clues ?? [], keys: parsed.keys ?? [] });
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const solve = (id: StationId) =>
    setState((s) => (s.solved.includes(id) ? s : { ...s, solved: [...s.solved, id] }));
  const addClue = (clue: string) =>
    setState((s) => (s.clues.includes(clue) ? s : { ...s, clues: [...s.clues, clue] }));
  const addKey = (key: KeyId) =>
    setState((s) => (s.keys.includes(key) ? s : { ...s, keys: [...s.keys, key] }));
  const reset = () => setState({ solved: [], clues: [], keys: [] });

  return (
    <GameContext.Provider
      value={{ ...state, solve, addClue, addKey, hasKey: (k) => state.keys.includes(k), reset }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be inside GameProvider");
  return ctx;
}
