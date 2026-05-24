import { motion, AnimatePresence } from "motion/react";
import type { GameState } from "@/lib/togyz";
import { legalMoves } from "@/lib/togyz";

interface Props {
  state: GameState;
  onPlay: (idx: number) => void;
  disabled?: boolean;
  hintIdx?: number | null;
}

function Stones({ count }: { count: number }) {
  const dots = Math.min(count, 18);
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="relative h-[70%] w-[70%]">
        {Array.from({ length: dots }).map((_, i) => {
          const angle = (i / Math.max(dots, 1)) * Math.PI * 2;
          const r = dots > 1 ? 18 + Math.min(dots, 12) * 0.8 : 0;
          const x = Math.cos(angle) * r;
          const y = Math.sin(angle) * r;
          return (
            <motion.span
              key={i}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.02, type: "spring", stiffness: 280, damping: 18 }}
              className="stone-bead absolute left-1/2 top-1/2 h-3 w-3 rounded-full sm:h-3.5 sm:w-3.5"
              style={{ transform: `translate(${x - 6}px, ${y - 6}px)` }}
            />
          );
        })}
      </div>
    </div>
  );
}

function Pit({
  idx,
  count,
  owner,
  active,
  onClick,
  isTuzdyk,
  highlighted,
  hint,
}: {
  idx: number;
  count: number;
  owner: "human" | "ai";
  active: boolean;
  onClick: () => void;
  isTuzdyk: boolean;
  highlighted: boolean;
  hint: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={!active}
      className={`group relative aspect-square w-full rounded-full transition-all ${
        active
          ? "cursor-pointer hover:-translate-y-1 hover:shadow-soft ring-2 ring-gold/80 ring-offset-2 ring-offset-sand"
          : "cursor-default"
      } ${!active && highlighted ? "ring-2 ring-gold/40 ring-offset-2 ring-offset-sand" : ""} ${
        hint ? "animate-pulse-gold" : ""
      }`}
      aria-label={`Pit ${idx + 1}, ${count} stones`}
    >
      <div className="hole-pit absolute inset-0 rounded-full" />
      {isTuzdyk && (
        <div className="absolute inset-1 rounded-full border-2 border-gold/70" />
      )}
      <Stones count={count} />
      <span
        className={`absolute ${owner === "human" ? "-bottom-6" : "-top-6"} left-1/2 -translate-x-1/2 text-sm font-semibold ${
          count > 0 ? "text-navy-deep" : "text-stone/60"
        }`}
      >
        {count}
      </span>
      {isTuzdyk && (
        <span className="absolute -top-2 -right-1 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy-deep shadow">
          Tuz
        </span>
      )}
    </button>
  );
}

function Kazan({ count, label, active }: { count: number; label: string; active: boolean }) {
  return (
    <div className={`relative flex h-full min-h-[120px] flex-col items-center justify-center rounded-[2rem] px-4 sm:px-6 ${active ? "ring-2 ring-gold" : ""}`}>
      <div className="kazan-pit absolute inset-0 rounded-[2rem]" />
      <div className="relative z-10 text-center">
        <div className="text-[10px] uppercase tracking-[0.25em] text-gold-soft">{label}</div>
        <AnimatePresence mode="popLayout">
          <motion.div
            key={count}
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            className="font-display text-4xl text-sand sm:text-5xl"
          >
            {count}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function Board({ state, onPlay, disabled, hintIdx }: Props) {
  const humanMoves = state.turn === "human" && !state.finished && !disabled ? legalMoves(state, "human") : [];
  const lastPath = state.lastMove?.path ?? [];

  // Visual layout: AI row top (idx 17 -> 9 left to right), human row bottom (0 -> 8 left to right)
  const aiRow = [17, 16, 15, 14, 13, 12, 11, 10, 9];
  const humanRow = [0, 1, 2, 3, 4, 5, 6, 7, 8];

  return (
    <div className="board-surface relative mx-auto w-full max-w-5xl rounded-[2.5rem] p-4 sm:p-6">
      <div className="kz-ornament pointer-events-none absolute inset-3 rounded-[2rem]" aria-hidden />
      <div className="relative grid grid-cols-[auto_1fr_auto] gap-3 sm:gap-5">
        {/* AI Kazan */}
        <Kazan count={state.kazan.ai} label="AI Kazan" active={state.turn === "ai"} />
        {/* Pits */}
        <div className="flex flex-col gap-6 py-2">
          <div className="grid grid-cols-9 gap-1.5 sm:gap-3">
            {aiRow.map((i) => (
              <Pit
                key={i}
                idx={i}
                count={state.pits[i]}
                owner="ai"
                active={false}
                onClick={() => {}}
                isTuzdyk={state.tuzdyk.human === i}
                highlighted={lastPath.includes(i)}
                hint={false}
              />
            ))}
          </div>
          <div className="ornament-border" />
          <div className={`relative rounded-3xl p-2 transition-all ${state.turn === "human" && !state.finished ? "bg-gold/5 ring-1 ring-gold/30" : ""}`}>
            {state.turn === "human" && !state.finished && (
              <div className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-navy-deep shadow">
                Your turn
              </div>
            )}
            <div className="grid grid-cols-9 gap-1.5 sm:gap-3">
              {humanRow.map((i) => (
                <Pit
                  key={i}
                  idx={i}
                  count={state.pits[i]}
                  owner="human"
                  active={humanMoves.includes(i)}
                  onClick={() => onPlay(i)}
                  isTuzdyk={state.tuzdyk.ai === i}
                  highlighted={lastPath.includes(i)}
                  hint={hintIdx === i}
                />
              ))}
            </div>
          </div>
        </div>
        {/* Human Kazan */}
        <Kazan count={state.kazan.human} label="Your Kazan" active={state.turn === "human"} />
      </div>
    </div>
  );
}
