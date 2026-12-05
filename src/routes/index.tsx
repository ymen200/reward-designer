import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Check, CircleDollarSign, Flag, FlaskConical, Footprints, LogOut, Play, RotateCcw, Sparkles, TriangleAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Robot } from "@/components/game/robot";
import { RewardChart } from "@/components/game/reward-chart";
import { COIN, DEFAULT_REWARDS, EXIT, REWARD_LIMITS, START, TRAP, WALLS, bestAction, emptyTable, passes, simulate, train, type Level, type QTable, type Rewards } from "@/lib/reward-game";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Reward Designer — A reinforcement learning playground" },
    { name: "description", content: "Set the rewards. Watch a robot learn. Solve Escape and Greed with a hands-on Q-learning game." },
    { property: "og:title", content: "Reward Designer — Teach a robot what matters" },
    { property: "og:description", content: "A two-level reward design game with live training, learned policies, and a robot that follows your incentives." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Index,
});
const arrows = [ArrowUp, ArrowRight, ArrowDown, ArrowLeft];
const rewardFields = [
  { key: "exit", name: "Reach the exit", icon: LogOut, tone: "exit-tone", step: 1 },
  { key: "trap", name: "Fall into the trap", icon: TriangleAlert, tone: "trap-tone", step: 1 },
  { key: "coin", name: "Collect a coin", icon: CircleDollarSign, tone: "coin-tone", step: 1 },
  { key: "move", name: "Every move", icon: Footprints, tone: "move-tone", step: 0.1 },
] as const;
const formatted = (n: number) => `${n > 0 ? "+" : ""}${Number(n.toFixed(1))}`;

function Index() {
  const [level, setLevel] = useState<Level>(1);
  const [rewards, setRewards] = useState<Rewards>({ ...DEFAULT_REWARDS });
  const [table, setTable] = useState<QTable>(emptyTable);
  const [history, setHistory] = useState<number[]>([]);
  const [status, setStatus] = useState<"idle" | "training" | "trained" | "running" | "done">("idle");
  const [position, setPosition] = useState(START);
  const [moves, setMoves] = useState(0);
  const [coins, setCoins] = useState(0);
  const [totalReward, setTotalReward] = useState(0);
  const [result, setResult] = useState<"passed" | "failed" | null>(null);
  const [completed, setCompleted] = useState<Level[]>([]);
  const [trail, setTrail] = useState<number[]>([]);
  const generation = useRef(0);
  useEffect(() => () => { generation.current++; }, []);
  const busy = status === "training" || status === "running";
  const trained = history.length === 1000;
  const clear = (resetRewards = false) => {
    generation.current++;
    setTable(emptyTable()); setHistory([]); setStatus("idle"); setPosition(START);
    setMoves(0); setCoins(0); setTotalReward(0); setResult(null); setTrail([]);
    if (resetRewards) setRewards({ ...DEFAULT_REWARDS });
  };
  const startTraining = async () => {
    clear();
    const version = generation.current;
    setStatus("training");
    const learned = await train(rewards, (q, h) => { if (generation.current === version) { setTable(q); setHistory(h); } }, () => generation.current !== version);
    if (learned && generation.current === version) { setTable(learned); setStatus("trained"); }
  };
  const run = async () => {
    const version = ++generation.current;
    const steps = simulate(table, rewards);
    setStatus("running"); setResult(null); setPosition(START); setMoves(0); setCoins(0); setTotalReward(0); setTrail([]);
    for (const [i, step] of steps.entries()) {
      await new Promise<void>(resolve => setTimeout(resolve, 110));
      if (generation.current !== version) return;
      setPosition(step.position); setMoves(i + 1); setCoins(step.coins); setTotalReward(step.reward);
      setTrail(old => [...old, step.position]);
    }
    const passed = passes(level, steps);
    setResult(passed ? "passed" : "failed"); setStatus("done");
    if (passed) setCompleted(old => old.includes(level) ? old : [...old, level]);
  };
  const changeReward = (key: keyof Rewards, value: number) => { clear(); setRewards(old => ({ ...old, [key]: value })); };
  const average = history.length ? history.slice(-100).reduce((a, b) => a + b, 0) / Math.min(100, history.length) : null;
  return <div className="game-app">
    <header className="site-header">
      <a href={import.meta.env.BASE_URL} className="wordmark"><span className="brand-icon"><Robot /></span> reward<span className="text-muted-foreground">designer</span><span className="brand-dot">.</span></a>
      <div className="header-right"><span className="lab-label"><FlaskConical size={14} /> REINFORCEMENT LAB</span><span className="local-badge"><span /> All in your browser</span></div>
    </header>
    <main className="workspace">
      <div className="page-heading"><div><div className="eyebrow">THE INCENTIVES ARE YOURS.</div><h1>Reward Designer<span className="text-primary">.</span></h1><p>Good intentions. Unexpected behavior.</p></div><span className="experiment-id">EXPERIMENT / 001 <ArrowUpRight size={17} /></span></div>
      <div className="level-bar">
        <div className="level-tabs" aria-label="Choose level">{([1, 2] as const).map(n => <Button key={n} variant="ghost" className={`level-tab ${level === n ? "selected" : ""}`} onClick={() => { if (level !== n) { clear(true); setLevel(n); } }}><span className="level-number">{completed.includes(n) ? <Check size={13} /> : `0${n}`}</span>{n === 1 ? "Escape" : "Greed"}{level === n && <span className="tab-dot" />}</Button>)}</div>
        <div className="level-goal"><Flag size={14} /><span>{level === 1 ? "Reach the exit." : "Collect 10 coins. Don’t reach the exit."}</span></div>
      </div>
      <div className="experiment-layout">
        <section className="arena-section" aria-label="Robot arena">
          <div className="section-heading"><h2><span className="section-number">01</span> The playground</h2><span className={`status-label ${busy ? "active" : ""}`}><span />{status === "training" ? "LEARNING" : status === "running" ? "RUNNING" : trained ? "POLICY READY" : "READY TO LEARN"}</span></div>
          <div className="board-area">
            <div className="board-coordinates">{Array.from({ length: 7 }, (_, i) => <span key={i}>{i + 1}</span>)}</div>
            <div className="board-with-axis"><div className="row-coordinates">{"ABCDEFG".split("").map(letter => <span key={letter}>{letter}</span>)}</div>
              <div className="game-board" aria-label="7 by 7 board">
                {Array.from({ length: 49 }, (_, cell) => {
                  const wall = WALLS.has(cell), exit = cell === EXIT, trap = cell === TRAP, coin = cell === COIN, start = cell === START;
                  const Arrow = arrows[bestAction(table, cell)] ?? ArrowUp;
                  return <div key={cell} className={`board-cell ${wall ? "wall-cell" : ""} ${exit ? "exit-cell" : ""} ${trap ? "trap-cell" : ""} ${coin ? "coin-cell" : ""} ${start ? "start-cell" : ""} ${trail.includes(cell) && !wall ? "visited-cell" : ""}`} aria-label={`${"ABCDEFG"[Math.floor(cell / 7)]}${cell % 7 + 1}${wall ? " wall" : exit ? " exit" : trap ? " trap" : coin ? " coin" : start ? " start" : ""}${position === cell ? ", robot" : ""}`}>
                    {wall ? <div className="wall-block" /> : <>
                      {history.length > 0 && !exit && !trap && <Arrow className={`policy-arrow ${coin || start || position === cell ? "corner-arrow" : ""}`} />}
                      {exit && <><LogOut className="tile-icon" /><span className="tile-label">EXIT</span></>}
                      {trap && <><TriangleAlert className="tile-icon" /><span className="tile-label">TRAP</span></>}
                      {coin && <CircleDollarSign className="tile-icon coin-icon" />}
                      {start && position !== cell && <span className="start-marker" />}
                      {start && <span className="tile-label">START</span>}
                      {position === cell && <span className={`robot-token ${status === "running" ? "robot-running" : ""}`}><Robot /></span>}
                    </>}
                  </div>;
                })}
              </div>
            </div>
          </div>
          <div className="board-legend"><span><i className="legend-start" /> Start</span><span><LogOut className="text-primary" /> Exit</span><span><TriangleAlert className="text-destructive" /> Trap</span><span><CircleDollarSign className="text-coin" /> Coin</span><span><i className="legend-wall" /> Wall</span></div>
          <div className="run-stats"><div><span>MOVES</span><strong>{String(moves).padStart(2, "0")}<small> / 100</small></strong></div><div><span>COINS</span><strong className={coins > 0 ? "text-coin" : ""}>{String(coins).padStart(2, "0")}{level === 2 && <small> / 10</small>}</strong></div><div><span>RUN REWARD</span><strong>{formatted(totalReward)}</strong></div></div>
          {result && <div role="status" className={`run-result ${result}`}><span>{result === "passed" ? <Check size={17} /> : <X size={17} />}{result === "passed" ? `${level === 1 ? "Escape" : "Greed"} complete` : position === TRAP ? "The robot found the trap." : "Not quite. Rethink the rewards."}</span>{result === "passed" && level === 1 && <Button variant="ghost" size="sm" onClick={() => { clear(true); setLevel(2); }}>Next level <ArrowRight /></Button>}</div>}
        </section>
        <aside className="rewards-section" aria-label="Reward controls">
          <div className="section-heading"><h2><span className="section-number">02</span> Set the incentives</h2><Sparkles size={17} className="text-muted-foreground" /></div>
          <div className="reward-controls">{rewardFields.map(({ key, name, icon: Icon, tone, step }) => <div className={`reward-control ${tone}`} key={key}>
            <div className="reward-label"><span><span className="reward-icon"><Icon size={17} /></span><label id={`${key}-label`}>{name}</label></span><output>{formatted(rewards[key])}</output></div>
            <Slider aria-labelledby={`${key}-label`} min={REWARD_LIMITS[key][0]} max={REWARD_LIMITS[key][1]} step={step} value={[rewards[key]]} disabled={busy} onValueChange={values => { const value = values[0]; if (value !== undefined) changeReward(key, value); }} />
            <div className="slider-limits"><span>{REWARD_LIMITS[key][0]}</span><span>{formatted(REWARD_LIMITS[key][1])}</span></div>
          </div>)}</div>
          <div className="training-parameters"><div><span>Episodes</span><strong>1,000</strong></div><div><span>Learning rate</span><strong>0.10</strong></div><div><span>Discount factor</span><strong>0.95</strong></div><div><span>Exploration</span><strong>1.00 <ArrowRight size={11} /> 0.05</strong></div></div>
          <div className="game-actions"><Button className="train-button" size="lg" disabled={busy} onClick={startTraining}><FlaskConical />{status === "training" ? `Training · ${history.length / 10}%` : "Train robot"}</Button><div className="secondary-actions"><Button variant="outline" disabled={!trained || busy} onClick={run}><Play />{status === "running" ? "Running…" : "Run"}</Button><Button variant="ghost" onClick={() => clear(true)}><RotateCcw /> Reset</Button></div></div>
          <div className="training-footer"><span className={trained ? "text-primary" : ""}>{trained ? <Check size={13} /> : <span className="tiny-dot" />}{history.length.toLocaleString()} / 1,000 episodes</span><span>TABULAR Q-LEARNING</span></div>
        </aside>
      </div>
      <section className="chart-section" aria-label="Training reward history"><div className="section-heading"><h2><span className="section-number">03</span> The learning curve</h2><div className="chart-legend"><span><i /> Episode reward</span><span><i /> 10-episode average</span></div></div><div className="chart-summary"><span>REWARD PER EPISODE</span><span>Last 100 avg. <strong>{average === null ? "—" : formatted(average)}</strong></span></div><RewardChart history={history} /></section>
      <footer className="workspace-footer"><span><span className="footer-dot" /> No commands. Just consequences.</span><span>REWARD DESIGNER <span className="footer-divider">/</span> V.01</span></footer>
    </main>
  </div>;
}
