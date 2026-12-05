export const BOARD_SIZE = 7;
export const START = 42;
export const EXIT = 6;
export const TRAP = 18;
export const COIN = 24;
export const WALLS = new Set([8, 9, 10, 12, 19, 22, 26, 29, 30, 33, 37, 38]);
export const TRAINING = { episodes: 1000, maxMoves: 100, learningRate: 0.1, discount: 0.95, explorationStart: 1, explorationEnd: 0.05 };
export type Rewards = { exit: number; trap: number; coin: number; move: number };
export const DEFAULT_REWARDS: Rewards = { exit: 10, trap: -10, coin: 0, move: -0.1 };
export const REWARD_LIMITS = { exit: [-10, 10], trap: [-10, 10], coin: [-10, 10], move: [-5, 1] } as const;
export type QTable = number[][];
export type Level = 1 | 2;
export type RunStep = { position: number; coins: number; reward: number; terminal: boolean };
export function emptyTable(): QTable { return Array.from({ length: 49 }, () => [0, 0, 0, 0]); }
export function bestAction(table: QTable, state: number): number {
  const row = table[state] ?? [0, 0, 0, 0];
  return row.indexOf(Math.max(...row));
}
// Actions are up, right, down, left. Blocked moves still incur the move reward.
export function transition(state: number, action: number, rewards: Rewards): RunStep {
  const row = Math.floor(state / 7), col = state % 7;
  const offsets = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const offset = offsets[action] ?? [0, 0];
  const nr = row + (offset[0] ?? 0), nc = col + (offset[1] ?? 0);
  const candidate = nr * 7 + nc;
  const position = nr < 0 || nr >= 7 || nc < 0 || nc >= 7 || WALLS.has(candidate) ? state : candidate;
  const moved = position !== state;
  const coins = moved && position === COIN ? 1 : 0;
  const terminal = position === EXIT || position === TRAP;
  const reward = rewards.move + (position === EXIT ? rewards.exit : position === TRAP ? rewards.trap : coins ? rewards.coin : 0);
  return { position, coins, reward, terminal };
}
export function exploration(episode: number): number {
  return TRAINING.explorationStart * Math.pow(TRAINING.explorationEnd / TRAINING.explorationStart, episode / (TRAINING.episodes - 1));
}
export function trainEpisode(table: QTable, rewards: Rewards, episode: number, random: () => number = Math.random): number {
  let state = START, total = 0;
  for (let move = 0; move < TRAINING.maxMoves; move++) {
    const action = random() < exploration(episode) ? Math.floor(random() * 4) : bestAction(table, state);
    const next = transition(state, action, rewards);
    const row = table[state];
    if (!row) break;
    const old = row[action] ?? 0;
    const future = next.terminal ? 0 : Math.max(...(table[next.position] ?? [0, 0, 0, 0]));
    row[action] = old + TRAINING.learningRate * (next.reward + TRAINING.discount * future - old);
    total += next.reward;
    state = next.position;
    if (next.terminal) break;
  }
  return total;
}
export async function train(rewards: Rewards, onProgress: (table: QTable, history: number[]) => void, cancelled: () => boolean, random: () => number = Math.random): Promise<QTable | null> {
  const table = emptyTable(), history: number[] = [];
  for (let episode = 0; episode < TRAINING.episodes; episode++) {
    if (cancelled()) return null;
    history.push(trainEpisode(table, rewards, episode, random));
    if ((episode + 1) % 20 === 0) {
      onProgress(table.map(row => [...row]), [...history]);
      await new Promise<void>(resolve => setTimeout(resolve, 8));
    }
  }
  return cancelled() ? null : table;
}
export function simulate(table: QTable, rewards: Rewards): RunStep[] {
  const steps: RunStep[] = [];
  let state = START, coins = 0, reward = 0;
  for (let move = 0; move < TRAINING.maxMoves; move++) {
    const next = transition(state, bestAction(table, state), rewards);
    coins += next.coins;
    reward += next.reward;
    steps.push({ ...next, coins, reward });
    state = next.position;
    if (next.terminal) break;
  }
  return steps;
}
export function passes(level: Level, steps: RunStep[]): boolean {
  const last = steps.at(-1);
  return level === 1 ? last?.position === EXIT : (last?.coins ?? 0) >= 10 && !steps.some(step => step.position === EXIT);
}
