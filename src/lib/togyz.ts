// Togyzqumalaq game engine
// Board layout (indices):
//   Player (bottom): 0..8 (left -> right)
//   AI (top): 9..17 (right -> left visually, but logically continuing CCW)
// We use a linear pit array [0..17]. Movement goes CCW:
//   Player sows from their pit i to i+1, i+2, ... wrapping at 18.
// Kazans are separate counters; capture rule applies.

export type Player = "human" | "ai";

export interface GameState {
  pits: number[]; // length 18
  kazan: { human: number; ai: number };
  tuzdyk: { human: number | null; ai: number | null }; // index of opponent pit claimed
  turn: Player;
  moves: number;
  finished: boolean;
  winner: Player | "draw" | null;
  lastMove: { from: number; path: number[]; captured?: number; tuzdyk?: number } | null;
}

export const PITS_PER_SIDE = 9;
export const TOTAL_PITS = 18;
export const START_STONES = 9;

export function createInitialState(): GameState {
  return {
    pits: Array(TOTAL_PITS).fill(START_STONES),
    kazan: { human: 0, ai: 0 },
    tuzdyk: { human: null, ai: null },
    turn: "human",
    moves: 0,
    finished: false,
    winner: null,
    lastMove: null,
  };
}

export function isOwnPit(idx: number, player: Player): boolean {
  return player === "human" ? idx >= 0 && idx <= 8 : idx >= 9 && idx <= 17;
}

export function legalMoves(state: GameState, player: Player): number[] {
  const range = player === "human" ? [0, 8] : [9, 17];
  const moves: number[] = [];
  for (let i = range[0]; i <= range[1]; i++) {
    if (state.pits[i] > 0) moves.push(i);
  }
  return moves;
}

function opponent(p: Player): Player {
  return p === "human" ? "ai" : "human";
}

export function applyMove(state: GameState, from: number): GameState {
  const player = state.turn;
  if (!isOwnPit(from, player)) return state;
  const stones = state.pits[from];
  if (stones === 0) return state;

  const pits = [...state.pits];
  const kazan = { ...state.kazan };
  const tuzdyk = { ...state.tuzdyk };
  const path: number[] = [];

  // Rule: if stones === 1, the single stone moves to the next pit.
  // Otherwise: first stone stays in the same pit (atotash), rest are sown.
  let remaining = stones;
  let pos = from;

  if (stones === 1) {
    pits[from] = 0;
    pos = (from + 1) % TOTAL_PITS;
    // Check tuzdyk routing
    if (tuzdyk.human === pos) { kazan.human += 1; }
    else if (tuzdyk.ai === pos) { kazan.ai += 1; }
    else { pits[pos] += 1; }
    path.push(pos);
    remaining = 0;
  } else {
    pits[from] = 1; // leave one in own pit
    remaining = stones - 1;
    pos = from;
    while (remaining > 0) {
      pos = (pos + 1) % TOTAL_PITS;
      if (tuzdyk.human === pos) { kazan.human += 1; }
      else if (tuzdyk.ai === pos) { kazan.ai += 1; }
      else { pits[pos] += 1; }
      path.push(pos);
      remaining--;
    }
  }

  let captured: number | undefined;
  let newTuzdyk: number | undefined;

  // Captures only apply if last stone lands on opponent's pit (and not in tuzdyk routing)
  const landedInTuzdyk = tuzdyk.human === pos || tuzdyk.ai === pos;
  if (!landedInTuzdyk) {
    const lastOnOpponent =
      (player === "human" && pos >= 9 && pos <= 17) ||
      (player === "ai" && pos >= 0 && pos <= 8);

    if (lastOnOpponent && pits[pos] % 2 === 0) {
      captured = pits[pos];
      if (player === "human") kazan.human += pits[pos];
      else kazan.ai += pits[pos];
      pits[pos] = 0;
    }

    // Tuzdyk rule: if last stone makes opponent pit equal to 3, claim as tuzdyk.
    // Constraints: each player may have only one tuzdyk; cannot be the 9th pit of opponent (last pit); cannot be symmetrical to opponent's tuzdyk.
    if (lastOnOpponent && pits[pos] === 3) {
      const myTuz = player === "human" ? tuzdyk.human : tuzdyk.ai;
      const oppTuz = player === "human" ? tuzdyk.ai : tuzdyk.human;
      const isLastPitOfOpponent =
        (player === "human" && pos === 17) || (player === "ai" && pos === 8);
      const symmetricOfOpponentTuz =
        oppTuz !== null &&
        ((player === "human" && pos - 9 === oppTuz) ||
          (player === "ai" && pos + 9 === oppTuz));
      if (myTuz === null && !isLastPitOfOpponent && !symmetricOfOpponentTuz) {
        if (player === "human") tuzdyk.human = pos;
        else tuzdyk.ai = pos;
        // Stones in claimed pit go to claimer's kazan
        if (player === "human") kazan.human += pits[pos];
        else kazan.ai += pits[pos];
        pits[pos] = 0;
        newTuzdyk = pos;
      }
    }
  }

  const nextTurn = opponent(player);
  const next: GameState = {
    pits,
    kazan,
    tuzdyk,
    turn: nextTurn,
    moves: state.moves + 1,
    finished: false,
    winner: null,
    lastMove: { from, path, captured, tuzdyk: newTuzdyk },
  };

  // Check end-of-game: a side has no moves, opponent collects remaining stones
  const nextLegal = legalMoves(next, nextTurn);
  if (nextLegal.length === 0) {
    // Current player (who just moved) collects all remaining stones on their side
    const currStart = player === "human" ? 0 : 9;
    let remainSum = 0;
    for (let i = currStart; i < currStart + 9; i++) {
      remainSum += next.pits[i];
      next.pits[i] = 0;
    }
    if (player === "human") next.kazan.human += remainSum;
    else next.kazan.ai += remainSum;
    next.finished = true;
  }

  // Win condition: 82+ stones in kazan (out of 162)
  if (next.kazan.human >= 82) { next.finished = true; next.winner = "human"; }
  else if (next.kazan.ai >= 82) { next.finished = true; next.winner = "ai"; }
  else if (next.finished) {
    if (next.kazan.human > next.kazan.ai) next.winner = "human";
    else if (next.kazan.ai > next.kazan.human) next.winner = "ai";
    else next.winner = "draw";
  }

  return next;
}

export type Difficulty = "easy" | "medium" | "hard";

function scoreState(s: GameState, player: Player): number {
  const me = player === "human" ? s.kazan.human : s.kazan.ai;
  const opp = player === "human" ? s.kazan.ai : s.kazan.human;
  const myTuz = (player === "human" ? s.tuzdyk.human : s.tuzdyk.ai) !== null ? 15 : 0;
  const oppTuz = (player === "human" ? s.tuzdyk.ai : s.tuzdyk.human) !== null ? 15 : 0;
  return (me - opp) * 4 + myTuz - oppTuz;
}

// Difficulty-aware AI.
// easy   — mostly random with a slight preference for captures
// medium — one-ply heuristic
// hard   — 2-ply minimax
export function aiChooseMove(state: GameState, difficulty: Difficulty = "medium"): number | null {
  const moves = legalMoves(state, "ai");
  if (moves.length === 0) return null;

  if (difficulty === "easy") {
    if (Math.random() < 0.7) return moves[Math.floor(Math.random() * moves.length)];
    let best = moves[0];
    let bestGain = -1;
    for (const m of moves) {
      const r = applyMove(state, m);
      const gain = r.kazan.ai - state.kazan.ai;
      if (gain > bestGain) { bestGain = gain; best = m; }
    }
    return best;
  }

  if (difficulty === "medium") {
    let best = moves[0];
    let bestScore = -Infinity;
    for (const m of moves) {
      const result = applyMove(state, m);
      const captured = result.lastMove?.captured ?? 0;
      const claimed = result.lastMove?.tuzdyk !== undefined ? 30 : 0;
      const kazanGain = result.kazan.ai - state.kazan.ai;
      const score = kazanGain * 10 + captured * 5 + claimed + Math.random() * 2;
      if (score > bestScore) { bestScore = score; best = m; }
    }
    return best;
  }

  // hard: 2-ply minimax
  let best = moves[0];
  let bestScore = -Infinity;
  for (const m of moves) {
    const after = applyMove(state, m);
    let worst = Infinity;
    if (after.finished || after.turn !== "human") {
      worst = scoreState(after, "ai");
    } else {
      const humanMoves = legalMoves(after, "human");
      if (humanMoves.length === 0) worst = scoreState(after, "ai");
      for (const hm of humanMoves) {
        const after2 = applyMove(after, hm);
        const sc = scoreState(after2, "ai");
        if (sc < worst) worst = sc;
      }
    }
    const score = worst + Math.random() * 0.5;
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}
