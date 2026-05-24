import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";

export const Route = createFileRoute("/culture")({
  head: () => ({
    meta: [
      { title: "Culture — Togyzqumalaq & Kazakh Heritage" },
      {
        name: "description",
        content:
          "Discover the cultural roots of Togyzqumalaq — the Kazakh game of nine pebbles — and its place in steppe traditions.",
      },
    ],
  }),
  component: CulturePage,
});

const SECTIONS = [
  {
    kicker: "Origin",
    title: "A game born on the steppe",
    body: "Togyzqumalaq (тоғызқұмалақ — literally 'nine pebbles') is a traditional Kazakh logic game played for more than a thousand years across the Central Asian steppe. Shepherds carved pits into the ground and played with small stones or animal droppings between flocks. The game spread across Kazakh, Kyrgyz, Karakalpak and Turkmen peoples, each with their own dialect of the rules.",
  },
  {
    kicker: "Symbolism",
    title: "Why nine?",
    body: "The number 9 is sacred in Turkic cultures — it symbolises completeness, the nine heavens, and the nine rivers of the steppe. The board's 9 pits, 9 stones per pit and the 81 stones a player needs to win all reflect this cosmology. The kazan (large pit) represents the family hearth where wealth is gathered.",
  },
  {
    kicker: "Tuzdyk",
    title: "The sacred pit",
    body: "Tuzdyk means 'salty' — the same word used for the salt at a guest's table. Claiming a tuzdyk on the opponent's side is like planting your flag in their pasture: every stone that lands there from then on belongs to you. It is the game's most strategic and most ceremonial moment.",
  },
  {
    kicker: "Today",
    title: "A living tradition",
    body: "Togyzqumalaq is recognised on the UNESCO Representative List of the Intangible Cultural Heritage of Humanity. It is taught in Kazakhstani schools, played in international tournaments, and studied as a mathematically rich, draw-resistant strategy game — a quiet, deep companion to chess and go.",
  },
];

const FACTS = [
  { k: "Players", v: "2" },
  { k: "Pits", v: "18 + 2 kazans" },
  { k: "Stones", v: "162" },
  { k: "To win", v: "82" },
];

function CulturePage() {
  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-10 sm:py-16">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-sand via-background to-sand-deep/40" />
        <div className="kz-ornament absolute inset-x-0 bottom-0 h-40 opacity-30" />
      </div>

      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between text-sm">
          <Link to="/" className="text-stone hover:text-navy">← Home</Link>
          <Link to="/game" className="text-stone hover:text-navy">Play →</Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-xs uppercase tracking-[0.25em] text-gold">Kazakh Heritage</div>
          <h1 className="mt-3 font-display text-5xl text-navy-deep sm:text-6xl">
            The story of <span className="text-gold">Togyzqumalaq</span>
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
            More than a game — a quiet ritual of the steppe, carried from grandfather to grandchild
            for a thousand years.
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {FACTS.map((f) => (
            <div key={f.k} className="glass rounded-2xl p-4 text-center">
              <div className="font-display text-3xl text-navy-deep">{f.v}</div>
              <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-stone">{f.k}</div>
            </div>
          ))}
        </div>

        <div className="mt-12 space-y-10">
          {SECTIONS.map((s, i) => (
            <motion.section
              key={s.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ delay: i * 0.05 }}
              className="rounded-3xl border border-border bg-card/70 p-6 backdrop-blur sm:p-8"
            >
              <div className="text-xs uppercase tracking-[0.25em] text-gold">{s.kicker}</div>
              <h2 className="mt-2 font-display text-3xl text-navy-deep sm:text-4xl">{s.title}</h2>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">{s.body}</p>
            </motion.section>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/tutorial"
            className="flex-1 rounded-full border border-border bg-card px-6 py-4 text-center text-sm font-medium text-navy-deep hover:bg-muted"
          >
            Learn the rules
          </Link>
          <Link
            to="/game"
            className="flex-1 rounded-full bg-navy-deep px-6 py-4 text-center text-sm font-semibold text-primary-foreground hover:bg-navy"
          >
            Play now →
          </Link>
        </div>
      </div>
    </main>
  );
}
