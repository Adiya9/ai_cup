import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import React, { useState } from "react";

export const Route = createFileRoute("/tutorial")({
  head: () => ({
    meta: [
      { title: "How to Play — Togyzqumalaq" },
      { name: "description", content: "Learn how to play Togyzqumalaq, the Kazakh strategy game, in a short interactive walkthrough." },
    ],
  }),
  component: Tutorial,
});

interface Step {
  title: string;
  body: string;
  visual: () => React.ReactNode;
}

function Row({ stones, highlight, path }: { stones: number[]; highlight?: number; path?: number[] }) {
  return (
    <div className="grid grid-cols-9 gap-2">
      {stones.map((s, i) => (
        <div key={i} className={`relative aspect-square rounded-full ${highlight === i ? "ring-2 ring-gold ring-offset-2 ring-offset-sand" : ""}`}>
          <div className="hole-pit absolute inset-0 rounded-full" />
          {path?.includes(i) && <div className="absolute inset-0 rounded-full bg-gold/20" />}
          <div className="relative grid h-full place-items-center text-xs font-semibold text-navy-deep">{s}</div>
        </div>
      ))}
    </div>
  );
}

const STEPS: Step[] = [
  {
    title: "The board",
    body: "Each player has 9 pits and a large kazan. Every pit starts with 9 stones (құмалақ) — 162 in total.",
    visual: () => (
      <div className="board-surface mx-auto max-w-2xl rounded-3xl p-4">
        <Row stones={Array(9).fill(9)} />
        <div className="ornament-border my-4" />
        <Row stones={Array(9).fill(9)} />
      </div>
    ),
  },
  {
    title: "Making a move",
    body: "Pick any of your pits with stones. You take all of them and sow one stone per pit, going counter-clockwise. The first stone stays in the same pit (atotash).",
    visual: () => (
      <div className="board-surface mx-auto max-w-2xl rounded-3xl p-4">
        <Row stones={[9,9,9,9,9,9,9,9,9]} />
        <div className="ornament-border my-4" />
        <Row stones={[9,9,1,10,10,10,10,10,10,]} highlight={2} path={[3,4,5,6,7,8]} />
      </div>
    ),
  },
  {
    title: "Capturing",
    body: "If your last stone lands in an opponent's pit and makes the count even, you capture all stones in it.",
    visual: () => (
      <div className="board-surface mx-auto max-w-2xl rounded-3xl p-4">
        <Row stones={[9,9,9,9,9,9,9,9,9].map((s,i) => i === 3 ? 0 : s)} highlight={3} />
        <div className="ornament-border my-4" />
        <Row stones={Array(9).fill(9)} />
        <p className="mt-3 text-center text-xs text-stone">+8 stones captured</p>
      </div>
    ),
  },
  {
    title: "Tuzdyk — the sacred pit",
    body: "If your last stone makes the opponent's pit equal to 3, that pit becomes your tuzdyk. All future stones landing there go straight to your kazan. Each player may claim only one.",
    visual: () => (
      <div className="board-surface mx-auto max-w-2xl rounded-3xl p-4">
        <div className="grid grid-cols-9 gap-2">
          {Array(9).fill(9).map((s, i) => (
            <div key={i} className="relative aspect-square rounded-full">
              <div className="hole-pit absolute inset-0 rounded-full" />
              {i === 4 && <div className="absolute inset-1 rounded-full border-2 border-gold" />}
              <div className="relative grid h-full place-items-center text-xs font-semibold text-navy-deep">{i===4?3:s}</div>
              {i === 4 && <span className="absolute -top-2 -right-1 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-navy-deep">Tuz</span>}
            </div>
          ))}
        </div>
        <div className="ornament-border my-4" />
        <Row stones={Array(9).fill(9)} />
      </div>
    ),
  },
  {
    title: "Winning",
    body: "The first player to collect more than 81 stones in their kazan wins. If a player has no moves left, the opponent collects the remaining stones on their side.",
    visual: () => (
      <div className="mx-auto max-w-md rounded-3xl p-6 text-center board-surface">
        <div className="font-display text-6xl text-navy-deep">82+</div>
        <p className="mt-2 text-sm text-stone">stones in your kazan to claim victory</p>
      </div>
    ),
  },
];

function Tutorial() {
  const [step, setStep] = useState(0);
  const s = STEPS[step];
  const last = step === STEPS.length - 1;

  return (
    <main className="relative min-h-screen px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between text-sm">
          <Link to="/" className="text-stone hover:text-navy">← Back</Link>
          <span className="text-stone">{step + 1} / {STEPS.length}</span>
        </div>

        <div className="mb-8 flex gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition ${i <= step ? "bg-gold" : "bg-border"}`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            <div>
              <div className="text-xs uppercase tracking-[0.25em] text-gold">Step {step + 1}</div>
              <h1 className="mt-2 font-display text-4xl text-navy-deep sm:text-5xl">{s.title}</h1>
              <p className="mt-3 max-w-xl text-base text-muted-foreground">{s.body}</p>
            </div>

            <div className="rounded-3xl">{s.visual()}</div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex items-center justify-between">
          <button
            onClick={() => setStep((v) => Math.max(0, v - 1))}
            disabled={step === 0}
            className="rounded-full border border-border bg-card px-5 py-2.5 text-sm text-navy-deep disabled:opacity-40"
          >
            Back
          </button>
          {last ? (
            <Link
              to="/game"
              className="rounded-full bg-navy-deep px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-navy"
            >
              Start playing →
            </Link>
          ) : (
            <button
              onClick={() => setStep((v) => Math.min(STEPS.length - 1, v + 1))}
              className="rounded-full bg-navy-deep px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-navy"
            >
              Next step →
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
