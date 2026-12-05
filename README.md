# 🤖 Reward Designer

**You can't control the robot. You can only choose what it gets rewarded for.**

### [▶ Play it in your browser](https://ymen200.github.io/reward-designer/)

Set the rewards, train the agent, and see what it learns. It follows your points, not your intentions.

## How to play

1. Pick a level.
2. Set the rewards for the exit, the trap, the coin and each move.
3. Press **Train** and watch the arrows and learning chart change.
4. Press **Run** to see the trained robot.
5. Didn't pass? Change the rewards and try again.

## Levels

| Level | Goal | What it shows |
|:--|:--|:--|
| 01 Escape | Reach the exit | Rewards shape behaviour |
| 02 Greed | Keep collecting the coin without leaving | Reward hacking |

## How it learns

The robot uses **tabular Q-learning**. It keeps a score for each move in each square and updates it after every step:

```text
Q(s, a) ← Q(s, a) + α · [ r + γ · max Q(s', a') − Q(s, a) ]
```

| Symbol | Meaning |
|:--|:--|
| `s`, `a` | Current square and chosen move |
| `r` | Reward received (the part you design) |
| `s'`, `a'` | Next square and its possible moves |
| `α` | Learning rate |
| `γ` | How much future rewards count |

It sometimes tries random moves to explore. Training runs entirely in your browser, with no server or API key.

## Run locally

```bash
git clone https://github.com/ymen200/reward-designer.git
cd reward-designer
npm install
npm run dev
```

## Built with

TypeScript · GitHub Actions · GitHub Pages

Game concept by me, built with the help of [Lovable](https://lovable.dev).

## Author

**Aymen Ouerghi**, AI engineering student at ESPRIT
[GitHub](https://github.com/ymen200) · [LinkedIn](https://www.linkedin.com/in/aymen-ouerghi-980bba246)
