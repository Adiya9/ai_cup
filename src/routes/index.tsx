import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useUserName } from "@/hooks/use-username";
import { UsernameGate } from "@/components/username-gate";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Togyzqumalaq — Kazakh Traditional Strategy Game" },
      { name: "description", content: "Learn and play Togyzqumalaq, the Kazakh national board game. A beautiful, modern, interactive experience." },
    ],
  }),
  component: Home,
});

function Home() {
  const { name } = useUserName();
  return (
    <main className="relative min-h-screen overflow-hidden">
      <UsernameGate />
      {/* Steppe gradient + ornament wash */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-sand via-background to-sand-deep/40" />
        <div className="kz-ornament absolute inset-x-0 bottom-0 h-40 opacity-30" />
        <div className="absolute -top-32 -right-32 h-[500px] w-[500px] rounded-full bg-gold/15 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-[500px] w-[500px] rounded-full bg-navy/20 blur-3xl" />
      </div>

      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-full bg-navy-deep grid place-items-center">
            <div className="h-3 w-3 rounded-full bg-gold" />
          </div>
          <span className="font-display text-xl text-navy-deep">Togyzqumalaq</span>
        </div>
        <div className="hidden sm:flex items-center gap-6 text-sm text-stone">
          <Link to="/tutorial" className="hover:text-navy">How to play</Link>
          <Link to="/culture" className="hover:text-navy">Culture</Link>
          <Link to="/game" className="hover:text-navy">Play</Link>
        </div>
      </nav>

      <section className="mx-auto flex max-w-6xl flex-col items-center px-6 pt-10 pb-24 text-center sm:pt-20">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-card/60 px-4 py-1.5 text-xs uppercase tracking-[0.25em] text-stone backdrop-blur"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-gold" /> Kazakh Heritage · 9 × 9
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mt-6 font-display text-5xl leading-[1.05] text-navy-deep sm:text-7xl md:text-8xl"
        >
          TOGYZ<span className="text-gold">QUMALAQ</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="mt-4 max-w-xl text-base text-muted-foreground sm:text-lg"
        >
          The traditional Kazakh strategy game of nine pits and nine stones.
          Calm. Ancient. Endlessly deep.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Link
            to="/game"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-navy-deep px-8 py-4 text-base font-semibold text-primary-foreground shadow-soft transition hover:translate-y-[-2px] hover:bg-navy"
          >
            Start Game
            <span className="transition group-hover:translate-x-1">→</span>
          </Link>
          <Link
            to="/tutorial"
            className="inline-flex items-center justify-center rounded-full border border-navy/15 bg-card/70 px-8 py-4 text-base font-medium text-navy-deep backdrop-blur transition hover:border-navy/30 hover:bg-card"
          >
            How to Play
          </Link>
        </motion.div>

        {name && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 text-sm text-stone"
          >
            Welcome back, <span className="font-semibold text-navy-deep">{name}</span>.
          </motion.p>
        )}

        {/* Mini decorative board preview */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-16 w-full max-w-3xl"
        >
          <div className="board-surface relative rounded-[2rem] p-4 sm:p-6">
            <div className="grid grid-cols-9 gap-1.5 sm:gap-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={"t" + i} className="hole-pit aspect-square rounded-full" />
              ))}
            </div>
            <div className="ornament-border my-4" />
            <div className="grid grid-cols-9 gap-1.5 sm:gap-3">
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={"b" + i} className="hole-pit aspect-square rounded-full" />
              ))}
            </div>
          </div>
        </motion.div>

        <div className="mt-20 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-3">
          {([
            { t: "Learn", d: "Step-by-step interactive tutorial built for beginners.", to: "/tutorial" as const },
            { t: "Play", d: "Smooth, calm AI opponent. Three difficulty levels.", to: "/game" as const },
            { t: "Culture", d: "A living piece of Kazakh heritage in your browser.", to: "/culture" as const },
          ]).map((f) => (
            <Link
              key={f.t}
              to={f.to}
              className="glass group rounded-2xl p-5 transition hover:-translate-y-1 hover:shadow-soft"
            >
              <div className="flex items-center justify-between">
                <div className="text-xs uppercase tracking-[0.25em] text-gold">{f.t}</div>
                <span className="text-gold opacity-0 transition group-hover:opacity-100">→</span>
              </div>
              <div className="mt-2 text-navy-deep">{f.d}</div>
            </Link>
          ))}
        </div>

        <Link to="/culture" className="mt-12 text-sm text-stone underline-offset-4 hover:text-navy hover:underline">
          Learn more about Kazakh culture →
        </Link>
      </section>
    </main>
  );
}
