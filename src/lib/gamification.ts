// ==================== XP & Progress System ====================
import { isLearningStep, LEARNING_MAP } from "@/content/learningMap";

const SLUG_STORE_KEY = "rl-platform-completed-lessons";
const PATH_TO_SLUG: Record<string, string> = Object.fromEntries(
  LEARNING_MAP.flatMap((s) => s.lessons.map((l) => [l.path, l.slug] as const)),
);

function syncSlugStoreFromPath(path: string) {
  try {
    const slug = PATH_TO_SLUG[path];
    if (!slug) return;
    const raw = localStorage.getItem(SLUG_STORE_KEY);
    const arr: string[] = raw ? JSON.parse(raw) : [];
    if (!arr.includes(slug)) {
      arr.push(slug);
      localStorage.setItem(SLUG_STORE_KEY, JSON.stringify(arr));
    }
  } catch {
    /* localStorage unavailable */
  }
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // emoji
  unlockedAt?: string; // ISO date
}

export interface UserProgress {
  xp: number;
  completedLessons: string[]; // lesson paths
  completedQuizzes: Record<string, number>; // path -> score (0-100)
  completedProjects: string[];
  streak: number;
  lastVisitDate: string; // YYYY-MM-DD
  firstVisitDate: string;
  badges: Badge[];
}

const STORAGE_KEY = "rl_platform_progress";

const defaultProgress: UserProgress = {
  xp: 0,
  completedLessons: [],
  completedQuizzes: {},
  completedProjects: [],
  streak: 0,
  lastVisitDate: "",
  firstVisitDate: "",
  badges: [],
};

export const ALL_BADGES: Badge[] = [
  { id: "first_step", name: "Первый шаг", description: "Завершить Урок 1.1", icon: "👣" },
  { id: "hello_rl", name: "Hello RL", description: "Завершить Уровень 1", icon: "🎓" },
  { id: "ppo_master", name: "PPO Мастер", description: "Завершить Урок 2.2 + quiz на 100%", icon: "🏆" },
  { id: "multi_agent", name: "Multi-Agent Architect", description: "Завершить Урок 3.2", icon: "🧠" },
  { id: "full_stack_rl", name: "Full Stack RL", description: "Завершить все уровни", icon: "⭐" },
  { id: "speedrunner", name: "Speedrunner", description: "Завершить курс за 14 дней", icon: "⚡" },
  { id: "streak_7", name: "Streak-7", description: "7 дней подряд", icon: "🔥" },
];

// Единый порядок занятий для рекомендаций, прогресса и наград.
const stageLessonPaths: string[][] = LEARNING_MAP.map((s) =>
  s.lessons.filter(isLearningStep).map((l) => l.path),
);
const level1Paths = stageLessonPaths[0] ?? [];
const allLessonPaths = stageLessonPaths.flat();

export function getProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaultProgress, ...JSON.parse(raw) };
  } catch (_e) {
    // localStorage недоступен или данные повреждены — возвращаем дефолт
  }
  return { ...defaultProgress };
}

function save(p: UserProgress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  window.dispatchEvent(new CustomEvent("progress-updated"));
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysBetween(a: string, b: string): number {
  return Math.floor((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

export function checkStreak(): number {
  const p = getProgress();
  const t = today();
  if (p.lastVisitDate === t) return 0; // already counted today

  if (!p.firstVisitDate) p.firstVisitDate = t;

  let xpGained = 0;
  if (p.lastVisitDate && daysBetween(p.lastVisitDate, t) === 1) {
    p.streak += 1;
    xpGained = 20;
    p.xp += 20;
  } else if (p.lastVisitDate !== t) {
    p.streak = 1;
    xpGained = 20;
    p.xp += 20;
  }
  p.lastVisitDate = t;
  const newBadges = checkBadges(p);
  save(p);
  return xpGained;
}

export function completeLesson(path: string): { xp: number; newBadges: Badge[] } {
  const p = getProgress();
  if (p.completedLessons.includes(path)) return { xp: 0, newBadges: [] };
  p.completedLessons.push(path);
  p.xp += 50;
  const newBadges = checkBadges(p);
  save(p);
  // Mirror into slug-based store (useLearningProgress) for sequential unlocking
  syncSlugStoreFromPath(path);
  return { xp: 50, newBadges };
}

export function completeQuiz(lessonPath: string, score: number): { xp: number; newBadges: Badge[] } {
  const p = getProgress();
  const prevScore = p.completedQuizzes[lessonPath] ?? -1;
  if (prevScore >= score) return { xp: 0, newBadges: [] };

  // Сохраняем реальную долю правильных ответов и не начисляем XP за каждую пересдачу.
  const xpGain = score === 100 ? 100 : prevScore < 1 && score > 0 ? 30 : 0;
  p.completedQuizzes[lessonPath] = score;
  p.xp += xpGain;
  const newBadges = checkBadges(p);
  save(p);
  return { xp: xpGain, newBadges };
}

export function completeProject(path: string): { xp: number; newBadges: Badge[] } {
  const p = getProgress();
  if (p.completedProjects.includes(path) || p.completedLessons.includes(path)) return { xp: 0, newBadges: [] };
  p.completedProjects.push(path);
  p.xp += 200;
  const newBadges = checkBadges(p);
  save(p);
  syncSlugStoreFromPath(path);
  return { xp: 200, newBadges };
}

export function getLevel(xp: number): number {
  return Math.floor(xp / 500) + 1;
}

export function getLevelProgress(xp: number): number {
  return (xp % 500) / 500 * 100;
}

export function getLevelCompletionPercent(levelIndex: number): number {
  const p = getProgress();
  const paths = stageLessonPaths[levelIndex] ?? [];
  if (paths.length === 0) return 0;
  const completed = new Set([...p.completedLessons, ...p.completedProjects]);
  const done = paths.filter((path) => completed.has(path)).length;
  return Math.round((done / paths.length) * 100);
}

function checkBadges(p: UserProgress): Badge[] {
  const newBadges: Badge[] = [];
  const has = (id: string) => p.badges.some((b) => b.id === id);
  const grant = (id: string) => {
    if (has(id)) return;
    const badge = ALL_BADGES.find((b) => b.id === id);
    if (badge) {
      const b = { ...badge, unlockedAt: new Date().toISOString() };
      p.badges.push(b);
      newBadges.push(b);
    }
  };

  const completed = new Set([...p.completedLessons, ...p.completedProjects]);
  if (p.completedLessons.includes("/courses/1-1")) grant("first_step");
  if (level1Paths.every((path) => completed.has(path))) grant("hello_rl");
  if (p.completedLessons.includes("/courses/2-2") && p.completedQuizzes["/courses/2-2"] === 100) grant("ppo_master");
  if (p.completedLessons.includes("/courses/3-2")) grant("multi_agent");
  if (allLessonPaths.every((path) => completed.has(path))) grant("full_stack_rl");
  if (p.streak >= 7) grant("streak_7");

  // Speedrunner: all lessons within 14 days
  if (p.firstVisitDate && allLessonPaths.every((path) => completed.has(path))) {
    if (daysBetween(p.firstVisitDate, today()) <= 14) grant("speedrunner");
  }

  return newBadges;
}

// Leaderboard mock data
export interface LeaderboardEntry {
  rank: number;
  name: string;
  xp: number;
  badges: number;
  avatar: string;
}

export function getMockLeaderboard(): LeaderboardEntry[] {
  return [
    { rank: 1, name: "Alex_RL", xp: 4200, badges: 6, avatar: "🤖" },
    { rank: 2, name: "NeuralNinja", xp: 3850, badges: 5, avatar: "🧠" },
    { rank: 3, name: "PolicyGrad", xp: 3400, badges: 5, avatar: "🎯" },
    { rank: 4, name: "RewardHacker", xp: 2900, badges: 4, avatar: "⚡" },
    { rank: 5, name: "DeepAgent", xp: 2650, badges: 4, avatar: "🕹️" },
    { rank: 6, name: "RL_Explorer", xp: 2100, badges: 3, avatar: "🔍" },
    { rank: 7, name: "Q_Learner", xp: 1800, badges: 3, avatar: "📊" },
    { rank: 8, name: "GradientDev", xp: 1500, badges: 2, avatar: "💻" },
    { rank: 9, name: "EnvBuilder", xp: 1200, badges: 2, avatar: "🏗️" },
    { rank: 10, name: "CuriousBot", xp: 800, badges: 1, avatar: "🤔" },
  ];
}

// ==================== Lesson Completion Helper ====================
// Accepts either "/courses/2-6" or "2-6" / "2.6" lesson ids and marks lesson complete.
export function markLessonComplete(lessonIdOrPath: string): { xp: number; newBadges: Badge[] } {
  let path = lessonIdOrPath;
  if (!path.startsWith("/courses/")) {
    path = `/courses/${path.replace(".", "-")}`;
  }
  return completeLesson(path);
}

export function isLessonComplete(lessonIdOrPath: string): boolean {
  let path = lessonIdOrPath;
  if (!path.startsWith("/courses/")) {
    path = `/courses/${path.replace(".", "-")}`;
  }
  const progress = getProgress();
  return progress.completedLessons.includes(path) || progress.completedProjects.includes(path);
}
