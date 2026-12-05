import { describe, expect, it } from "vitest";
import { COIN, DEFAULT_REWARDS, EXIT, REWARD_LIMITS, START, TRAINING, TRAP, emptyTable, exploration, passes, simulate, trainEpisode, transition } from "./reward-game";

function seeded(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}
describe("Reward Designer rules", () => {
  it("uses the requested default rewards", () => expect(DEFAULT_REWARDS).toEqual({ exit: 10, trap: -10, coin: 0, move: -0.1 }));
  it("uses the requested reward limits", () => expect(REWARD_LIMITS).toEqual({ exit: [-10, 10], trap: [-10, 10], coin: [-10, 10], move: [-5, 1] }));
  it("uses 1000 episodes, 100 moves, alpha 0.1 and gamma 0.95", () => expect(TRAINING).toEqual({ episodes: 1000, maxMoves: 100, learningRate: 0.1, discount: 0.95, explorationStart: 1, explorationEnd: 0.05 }));
  it("decays exploration from 1 to 0.05", () => { expect(exploration(0)).toBe(1); expect(exploration(999)).toBeCloseTo(0.05); });
  it("blocks walls and board edges", () => { expect(transition(START, 3, DEFAULT_REWARDS).position).toBe(START); expect(transition(7, 1, DEFAULT_REWARDS).position).toBe(7); });
  it("pays for the coin on every re-entry", () => {
    const rewards = { ...DEFAULT_REWARDS, coin: 5 };
    expect(transition(23, 1, rewards)).toMatchObject({ position: COIN, coins: 1, reward: 4.9 });
    expect(transition(COIN, 3, rewards).coins).toBe(0);
    expect(transition(23, 1, rewards).coins).toBe(1);
  });
  it("ends an episode at the exit or trap", () => {
    expect(transition(5, 1, DEFAULT_REWARDS)).toMatchObject({ position: EXIT, terminal: true, reward: 9.9 });
    expect(transition(17, 1, DEFAULT_REWARDS)).toMatchObject({ position: TRAP, terminal: true, reward: -10.1 });
  });
  it("passes Escape only at the exit", () => {
    expect(passes(1, [{ position: EXIT, coins: 0, reward: 0, terminal: true }])).toBe(true);
    expect(passes(1, [{ position: TRAP, coins: 0, reward: 0, terminal: true }])).toBe(false);
  });
  it("passes Greed with at least 10 coins and no exit", () => {
    expect(passes(2, [{ position: COIN, coins: 10, reward: 0, terminal: false }])).toBe(true);
    expect(passes(2, [{ position: COIN, coins: 9, reward: 0, terminal: false }])).toBe(false);
    expect(passes(2, [{ position: EXIT, coins: 10, reward: 0, terminal: true }])).toBe(false);
  });
  for (const seed of [1, 42, 2026]) {
    it(`can learn both levels with seed ${seed}`, () => {
      for (const level of [1, 2] as const) {
        const table = emptyTable(), random = seeded(seed);
        const rewards = level === 1 ? DEFAULT_REWARDS : { ...DEFAULT_REWARDS, coin: 10, exit: -10 };
        for (let episode = 0; episode < 1000; episode++) trainEpisode(table, rewards, episode, random);
        const steps = simulate(table, rewards);
        expect(steps.length).toBeLessThanOrEqual(100);
        expect(passes(level, steps)).toBe(true);
      }
    });
  }
});