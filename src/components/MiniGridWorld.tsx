import { useReducer, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Play,
  Pause,
  RotateCcw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

const GRID_SIZE = 5;
const GOAL = { r: 0, c: 4 };
const TRAP = { r: 2, c: 2 };
const START = { r: 4, c: 0 };
const WALLS = [
  { r: 1, c: 1 },
  { r: 1, c: 2 },
  { r: 3, c: 3 },
];

type Direction = "up" | "down" | "left" | "right";
type CellType = "empty" | "agent" | "goal" | "trap" | "wall" | "visited";

const isWall = (r: number, c: number) =>
  WALLS.some((w) => w.r === r && w.c === c);

const CELL_STYLES: Record<CellType, string> = {
  empty: "bg-muted/10 border-border/20",
  agent:
    "bg-primary/30 border-primary/50 shadow-[0_0_10px_hsl(180_100%_50%/0.3)]",
  goal: "bg-green-500/20 border-green-500/40",
  trap: "bg-red-500/20 border-red-500/40",
  wall: "bg-muted/40 border-border/50",
  visited: "bg-primary/5 border-primary/10",
};

const CELL_CONTENT: Record<CellType, string> = {
  empty: "",
  agent: "\u{1F916}",
  goal: "\u2B50",
  trap: "\u{1F480}",
  wall: "\u{1F9F1}",
  visited: "\u00B7",
};

const DIR_ARROW: Record<Direction, string> = {
  up: "\u2191",
  down: "\u2193",
  left: "\u2190",
  right: "\u2192",
};

const initial = {
  agentPos: START,
  totalReward: 0,
  steps: 0,
  history: [] as string[],
  visited: new Set([`${START.r},${START.c}`]),
  gameOver: false,
  isRunning: false,
};
const arrows: Record<string, Direction> = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
};

function transition(state: typeof initial, action: Direction | "reset" | "toggle") {
  if (action === "reset") return initial;
  if (state.gameOver) return state;
  if (action === "toggle") return { ...state, isRunning: !state.isRunning };
  const { r, c } = state.agentPos;
  const nr = r + Number(action === "down") - Number(action === "up");
  const nc = c + Number(action === "right") - Number(action === "left");
  if (nr < 0 || nr >= GRID_SIZE || nc < 0 || nc >= GRID_SIZE || isWall(nr, nc)) return state;
  const gameOver = nr === GOAL.r && nc === GOAL.c;
  const reward = gameOver ? 10 : nr === TRAP.r && nc === TRAP.c ? -5 : -1;
  return {
    agentPos: { r: nr, c: nc },
    totalReward: state.totalReward + reward,
    steps: state.steps + 1,
    history: [...state.history.slice(-4), `${DIR_ARROW[action]} ${reward > 0 ? "+" : ""}${reward}`],
    visited: new Set([...state.visited, `${nr},${nc}`]),
    gameOver,
    isRunning: !gameOver && state.isRunning,
  };
}

const MiniGridWorld = () => {
  const [{ agentPos, totalReward, steps, history, visited, gameOver, isRunning }, move] =
    useReducer(transition, initial);

  useEffect(() => {
    if (!isRunning) return;
    const directions = Object.values(arrows);
    const timer = setInterval(() => move(directions[Math.floor(Math.random() * directions.length)]), 600);
    return () => clearInterval(timer);
  }, [isRunning]);

  const getCellType = (r: number, c: number): CellType => {
    if (r === agentPos.r && c === agentPos.c) return "agent";
    if (r === GOAL.r && c === GOAL.c) return "goal";
    if (r === TRAP.r && c === TRAP.c) return "trap";
    if (isWall(r, c)) return "wall";
    if (visited.has(`${r},${c}`)) return "visited";
    return "empty";
  };

  const controlsDisabled = gameOver || isRunning;

  return (
    <div className="bg-card/40 rounded-xl border border-border/50 p-3 sm:p-6 space-y-4 focus-visible:outline-primary"
      role="group" aria-label="Поле робота. Используйте клавиши со стрелками" tabIndex={0}
      onKeyDown={event => {
        if (controlsDisabled || !arrows[event.key] || event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        move(arrows[event.key]);
      }}>
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-semibold text-foreground text-sm">
            Мини-GridWorld
          </h4>
          <p className="text-xs text-muted-foreground">
            Управляйте агентом стрелками или включите автоигру
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => move("toggle")}
            aria-label={isRunning ? "Приостановить автоигру" : "Включить автоигру"}
            disabled={gameOver}
          >
            {isRunning ? (
              <Pause className="w-3 h-3" />
            ) : (
              <Play className="w-3 h-3" />
            )}
          </Button>
          <Button size="sm" variant="outline" aria-label="Сбросить поле" onClick={() => move("reset")}>
            <RotateCcw className="w-3 h-3" />
          </Button>
        </div>
      </div>

      <div className="flex gap-6 items-start flex-col sm:flex-row">
        {/* Grid */}
        <div className="grid grid-cols-5 gap-1 w-full max-w-[216px] shrink-0">
          {Array.from({ length: GRID_SIZE }, (_, r) =>
            Array.from({ length: GRID_SIZE }, (_, c) => {
              const type = getCellType(r, c);
              return (
                <div
                  key={`${r}-${c}`}
                  className={`aspect-square min-w-0 rounded-md border flex items-center justify-center text-lg transition-all duration-300 ${CELL_STYLES[type]}`}
                >
                  {CELL_CONTENT[type]}
                </div>
              );
            }),
          )}
        </div>

        {/* Controls & Stats */}
        <div className="flex-1 space-y-3 w-full">
          <div className="grid grid-cols-3 gap-1 w-fit mx-auto sm:mx-0">
            <div />
            <Button
              size="sm"
              variant="ghost"
              aria-label="Вверх"
              onClick={() => move("up")}
              disabled={controlsDisabled}
              className="h-8 w-8 p-0"
            >
              <ArrowUp className="w-4 h-4" />
            </Button>
            <div />
            <Button
              size="sm"
              variant="ghost"
              aria-label="Влево"
              onClick={() => move("left")}
              disabled={controlsDisabled}
              className="h-8 w-8 p-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="h-8 w-8" />
            <Button
              size="sm"
              variant="ghost"
              aria-label="Вправо"
              onClick={() => move("right")}
              disabled={controlsDisabled}
              className="h-8 w-8 p-0"
            >
              <ArrowRight className="w-4 h-4" />
            </Button>
            <div />
            <Button
              size="sm"
              variant="ghost"
              aria-label="Вниз"
              onClick={() => move("down")}
              disabled={controlsDisabled}
              className="h-8 w-8 p-0"
            >
              <ArrowDown className="w-4 h-4" />
            </Button>
            <div />
          </div>

          <div role="status" className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 rounded-lg bg-muted/20 border border-border/30 text-center">
              <p className="text-muted-foreground">Шагов</p>
              <p className="font-mono font-bold text-foreground">{steps}</p>
            </div>
            <div className="p-2 rounded-lg bg-muted/20 border border-border/30 text-center">
              <p className="text-muted-foreground">Награда</p>
              <p
                className={`font-mono font-bold ${totalReward >= 0 ? "text-green-400" : "text-red-400"}`}
              >
                {totalReward > 0 ? "+" : ""}
                {totalReward}
              </p>
            </div>
          </div>

          {history.length > 0 && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground font-medium">
                История:
              </p>
              {history.map((h, i) => (
                <p
                  key={i}
                  className="text-xs font-mono text-muted-foreground/70"
                >
                  {h}
                </p>
              ))}
            </div>
          )}

          {gameOver && (
            <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/30 text-center">
              <p className="text-sm font-semibold text-green-400">
                Цель достигнута!
              </p>
              <p className="text-xs text-muted-foreground">
                Итог: {totalReward} за {steps} шагов
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-4 text-xs text-muted-foreground flex-wrap">
        <span>{CELL_CONTENT.agent} Агент</span>
        <span>{CELL_CONTENT.goal} Цель (+10)</span>
        <span>{CELL_CONTENT.trap} Ловушка (-5)</span>
        <span>{CELL_CONTENT.wall} Стена</span>
        <span>{CELL_CONTENT.visited} Обычный шаг (−1)</span>
      </div>
    </div>
  );
};

export default MiniGridWorld;
