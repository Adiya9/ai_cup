import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Board } from "@/components/board";
import { Confetti } from "@/components/confetti";
import { UsernameGate } from "@/components/username-gate";
import { useUserName } from "@/hooks/use-username";
import {
  aiChooseMove,
  applyMove,
  createInitialState,
  legalMoves,
  type Difficulty,
  type GameState,
} from "@/lib/togyz";

export const Route = createFileRoute("/game")({
  head: () => ({
    meta: [
      { title: "Play — Togyzqumalaq" },
      { name: "description", content: "Play Togyzqumalaq against a calm, friendly AI opponent." },
    ],
  }),
  component: GamePage,
});

function formatTime(ms: number) {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m.toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`;
}

function GamePage() {
  const { name } = useUserName();
  const [difficulty, setDifficulty] = useState<Difficulty>(() => {
    if (typeof window === "undefined") return "medium";
    return (localStorage.getItem("togyz-difficulty") as Difficulty) || "medium";
  });
  const [state, setState] = useState<GameState>(() => createInitialState());
  const [history, setHistory] = useState<GameState[]>([]);
  const [showCoach, setShowCoach] = useState(true);
  const [coachStep, setCoachStep] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number>(Date.now());

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("togyz-difficulty", difficulty);
  }, [difficulty]);

  // Timer
  useEffect(() => {
    if (state.finished) return;
    const id = setInterval(() => setElapsed(Date.now() - startRef.current), 1000);
    return () => clearInterval(id);
  }, [state.finished]);

  // AI move
  useEffect(() => {
    if (state.turn !== "ai" || state.finished) return;
    const t = setTimeout(() => {
      const m = aiChooseMove(state, difficulty);
      if (m === null) return;
      setHistory((h) => [...h, state]);
      setState((s) => applyMove(s, m));
    }, 900);
    return () => clearTimeout(t);
  }, [state, difficulty]);

  const onPlay = useCallback(
    (idx: number) => {
      if (state.turn !== "human" || state.finished) return;
      setHistory((h) => [...h, state]);
      setState((s) => applyMove(s, idx));
      if (showCoach) setShowCoach(false);
    },
    [state, showCoach],
  );

  const undo = () => {
    if (history.length === 0) return;
    // undo to player's previous turn
    const newHist = [...history];
    let prev = newHist.pop()!;
    if (prev.turn === "ai" && newHist.length > 0) prev = newHist.pop()!;
    setHistory(newHist);
    setState(prev);
  };

  const reset = () => {
    setState(createInitialState());
    setHistory([]);
    setElapsed(0);
    startRef.current = Date.now();
    setShowCoach(true);
    setCoachStep(0);
  };

  const humanMoves = useMemo(
    () => (state.turn === "human" && !state.finished ? legalMoves(state, "human") : []),
    [state],
  );
  const hintIdx = showCoach && coachStep === 1 && humanMoves.length > 0 ? humanMoves[Math.floor(humanMoves.length / 2)] : null;

  const turnLabel = state.finished
    ? "Game over"
    : state.turn === "human"
      ? `${name ?? "Your"} turn`
      : "AI is thinking…";

  return (
    <main className="relative min-h-screen px-3 py-6 sm:px-6 sm:py-10">
      <UsernameGate />
      <Confetti active={state.finished && state.winner === "human"} />

      <div className="mx-auto max-w-5xl">
        {/* Top bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2 text-sm text-stone hover:text-navy">
            <span className="h-7 w-7 rounded-full bg-navy-deep grid place-items-center">
              <span className="h-2 w-2 rounded-full bg-gold" />
            </span>
            <span className="font-display text-lg text-navy-deep">Togyzqumalaq</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
              {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  onClick={() => { setDifficulty(d); reset(); }}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    difficulty === d
                      ? "bg-navy-deep text-primary-foreground"
                      : "text-stone hover:text-navy"
                  }`}
                  aria-pressed={difficulty === d}
                >
                  {d}
                </button>
              ))}
            </div>
            <button onClick={undo} disabled={history.length === 0 || state.finished} className="rounded-full border border-border bg-card px-4 py-2 text-navy-deep transition hover:bg-muted disabled:opacity-40">
              Undo
            </button>
            <button onClick={reset} className="rounded-full bg-navy-deep px-4 py-2 text-primary-foreground hover:bg-navy">
              Reset
            </button>
          </div>
        </div>

        {/* Score / Turn */}
        <div className="mb-5 grid grid-cols-3 gap-3 sm:gap-5">
          <div className="glass rounded-2xl p-4">
            <div className="text-[10px] uppercase tracking-[0.25em] text-stone">AI</div>
            <div className="font-display text-3xl text-navy-deep">{state.kazan.ai}</div>
          </div>
          <div className="glass rounded-2xl p-4 text-center">
            <div className="text-[10px] uppercase tracking-[0.25em] text-gold">Turn</div>
            <AnimatePresence mode="wait">
              <motion.div
                key={turnLabel}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="font-display text-xl text-navy-deep sm:text-2xl"
              >
                {turnLabel}
              </motion.div>
            </AnimatePresence>
            <div className="mt-1 text-xs text-stone">
              Moves {state.moves} · {formatTime(elapsed)}
            </div>
          </div>
          <div className="glass rounded-2xl p-4 text-right">
            <div className="text-[10px] uppercase tracking-[0.25em] text-stone">{name ?? "You"}</div>
            <div className="font-display text-3xl text-navy-deep">{state.kazan.human}</div>
          </div>
        </div>

        <Board state={state} onPlay={onPlay} hintIdx={hintIdx} />

        {/* Coach */}
        <AnimatePresence>
          {showCoach && !state.finished && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="mx-auto mt-6 max-w-2xl rounded-2xl border border-gold/30 bg-card p-4 shadow-soft"
            >
              <div className="flex items-start gap-3">
                <div className="h-8 w-8 shrink-0 rounded-full bg-gold/20 grid place-items-center text-gold">★</div>
                <div className="flex-1">
                  <div className="text-xs uppercase tracking-[0.2em] text-gold">Coach</div>
                  {coachStep === 0 && (
                    <p className="mt-1 text-sm text-navy-deep">
                      Welcome{name ? `, ${name}` : ""}! The bottom row is yours. Pick any pit with stones to play.
                    </p>
                  )}
                  {coachStep === 1 && (
                    <p className="mt-1 text-sm text-navy-deep">
                      Glowing pit is a suggestion. Try clicking it — stones will travel counter-clockwise.
                    </p>
                  )}
                  <div className="mt-3 flex justify-end gap-2">
                    <button onClick={() => setShowCoach(false)} className="text-xs text-stone hover:text-navy">
                      Dismiss
                    </button>
                    <button
                      onClick={() => (coachStep === 0 ? setCoachStep(1) : setShowCoach(false))}
                      className="rounded-full bg-navy-deep px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-navy"
                    >
                      {coachStep === 0 ? "Next" : "Got it"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* End screen */}
      <AnimatePresence>
        {state.finished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 grid place-items-center bg-navy-deep/40 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-md rounded-3xl bg-card p-8 text-center shadow-soft border border-border"
            >
              <div className="text-xs uppercase tracking-[0.25em] text-gold">
                {state.winner === "human" ? "Victory" : state.winner === "ai" ? "Defeat" : "Draw"}
              </div>
              <h2 className="mt-2 font-display text-5xl text-navy-deep">
                {state.winner === "human" ? "You win!" : state.winner === "ai" ? "AI wins" : "It's a draw"}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {state.kazan.human} – {state.kazan.ai} · {state.moves} moves · {formatTime(elapsed)}
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2 text-left">
                <div className="rounded-xl bg-muted p-3">
                  <div className="text-[10px] uppercase tracking-wider text-stone">Moves</div>
                  <div className="font-display text-2xl text-navy-deep">{state.moves}</div>
                </div>
                <div className="rounded-xl bg-muted p-3">
                  <div className="text-[10px] uppercase tracking-wider text-stone">Time</div>
                  <div className="font-display text-2xl text-navy-deep">{formatTime(elapsed)}</div>
                </div>
                <div className="rounded-xl bg-muted p-3">
                  <div className="text-[10px] uppercase tracking-wider text-stone">Stones</div>
                  <div className="font-display text-2xl text-navy-deep">{state.kazan.human}</div>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <button onClick={reset} className="flex-1 rounded-full bg-navy-deep px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-navy">
                  Play again
                </button>
                <Link to="/" className="flex-1 rounded-full border border-border bg-card px-5 py-3 text-sm font-medium text-navy-deep hover:bg-muted">
                  Home
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
