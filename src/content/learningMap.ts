import { LESSON_CONTEXT_LINKS, type ContextLink } from "./lessonContextLinks";

export interface Lesson {
  id: string;
  slug: string;
  title: string;
  type: "lesson" | "project";
  path: string;
  contextLinks: ContextLink[];
  practice?: { start: string; prompt: string };
}

export interface Stage {
  id: string;
  slug: string;
  title: string;
  description: string;
  tag: string;
  weeks: number;
  lessons: Lesson[];
}

function linksFor(slug: string): ContextLink[] {
  return LESSON_CONTEXT_LINKS[slug] ?? [];
}

export const LEARNING_MAP: Stage[] = [
  {
    id: "stage-1",
    slug: "stage-1",
    title: "Новичок",
    description: "От первых шагов робота до балансировки шара в Unity. Сравните стратегии, обучите DQN в PyTorch и проверьте свою модель PPO в 3D.",
    tag: "FREE",
    weeks: 6,
    lessons: [
      { id: "1-1", slug: "basics-rl", title: "Что такое обучение с подкреплением?", type: "lesson", path: "/courses/1-1", contextLinks: linksFor("basics-rl"),
        practice: {
          start: "Нужен только браузер. Позже понадобятся Python, а для проекта — ПК с Windows x64 и Unity.",
          prompt: "Два маршрута, число шагов и награды. Какое правило сделало один путь выгоднее?",
        },
      },
      { id: "1-2", slug: "setup-pytorch-unity", title: "Установка окружения: PyTorch + Unity ML-Agents", type: "lesson", path: "/courses/1-2", contextLinks: linksFor("setup-pytorch-unity"),
        practice: {
          start: "Вспомните цикл «наблюдение → действие → награда». Теперь один такой шаг выполнит Python.",
          prompt: "Версии Python и PyTorch, размер наблюдения, число действий. Укажите, где будете запускать Unity и открылась ли сцена E04.",
        },
      },
      { id: "1-3", slug: "mdp", title: "Марковские процессы принятия решений (MDP)", type: "lesson", path: "/courses/1-3", contextLinks: linksFor("mdp"),
        practice: {
          start: "Откройте папку rl-course и активируйте среду mlagents. Понадобятся NumPy и Matplotlib.",
          prompt: "Запишите V старта для случайной и оптимальной политик при скольжении 0,1. Как изменилась оптимальная V при 0,5 и почему?",
        },
      },
      { id: "1-4", slug: "q-learning-tabular", title: "Q-Learning: табличный метод", type: "lesson", path: "/courses/1-4", contextLinks: linksFor("q-learning-tabular"),
        practice: {
          start: "В RoomBot были известны вероятности переходов. Сейчас агент получает только отдельные примеры шагов.",
          prompt: "Успехи из 100 после короткого и полного обучения, первое действие и маршрут. Что изменилось в строке старта?",
        },
      },
      { id: "1-5", slug: "cartpole", title: "CartPole: среда и случайный агент", type: "lesson", path: "/courses/1-5", contextLinks: linksFor("cartpole"),
        practice: {
          start: "На FrozenLake каждую клетку можно пронумеровать. Теперь вместо номера агент получит четыре непрерывные величины.",
          prompt: "Средняя награда и стандартное отклонение за 100 эпизодов. Сохраните cartpole_random.npz для сравнения с DQN.",
        },
      },
      { id: "1-6", slug: "basic-dqn", title: "DQN с нуля на PyTorch", type: "lesson", path: "/courses/1-6", contextLinks: linksFor("basic-dqn"),
        practice: {
          start: "Возьмите cartpole_random.npz из урока 1.5. Оставьте ту же среду, правила подсчёта и набор тестовых стартов.",
          prompt: "Средние награды двух агентов, разность и число побед DQN из 100. Чем отличались отбор модели и итоговый тест?",
        },
      },
      { id: "1-7", slug: "exploration-exploitation", title: "Exploration vs Exploitation", type: "lesson", path: "/courses/1-7", contextLinks: linksFor("exploration-exploitation"),
        practice: {
          start: "В DQN случайность помогала собрать опыт. Уберём движение между состояниями и проверим сам способ выбора.",
          prompt: "Для трёх методов запишите награду и долю лучших действий. Объясните крайние значения epsilon и выбор действий при проверке PPO.",
        },
      },
      { id: "p-1", slug: "project-1", title: "Проект 1. Баланс в 3D", type: "project", path: "/courses/project-1", contextLinks: linksFor("project-1"),
        practice: {
          start: "Нужны Windows x64, редактор Unity и лаборатория из 1.2. Используйте тот же порядок проверки, что и для DQN.",
          prompt: "Имя полного прогона, seed, средние награды Python и Unity, их отношение и число эпизодов. Как агент управляет шаром и что подтверждает запуск ONNX?",
        },
      },
    ],
  },
  {
    id: "stage-2",
    slug: "stage-2",
    title: "Средний",
    description: "Policy Gradient, PPO, непрерывные действия, параллельные среды и мониторинг.",
    tag: "PRO",
    weeks: 6,
    lessons: [
      { id: "2-1", slug: "policy-gradient", title: "Policy Gradient и теорема градиента", type: "lesson", path: "/courses/2-1", contextLinks: linksFor("policy-gradient") },
      { id: "2-2", slug: "ppo", title: "PPO — реализация с нуля", type: "lesson", path: "/courses/2-2", contextLinks: linksFor("ppo") },
      { id: "2-3", slug: "continuous-actions", title: "Непрерывные действия и Actor-Critic", type: "lesson", path: "/courses/2-3", contextLinks: linksFor("continuous-actions") },
      { id: "2-4", slug: "reward-shaping", title: "Reward Shaping", type: "lesson", path: "/courses/2-4", contextLinks: linksFor("reward-shaping") },
      { id: "2-5", slug: "parallel-envs", title: "Параллельные среды", type: "lesson", path: "/courses/2-5", contextLinks: linksFor("parallel-envs") },
      { id: "2-6", slug: "tensorboard-wandb", title: "TensorBoard и W&B", type: "lesson", path: "/courses/2-6", contextLinks: linksFor("tensorboard-wandb") },
      { id: "p-2", slug: "project-2", title: "Проект: 3D-охотник", type: "project", path: "/courses/project-2", contextLinks: linksFor("project-2") },
      { id: "p-3", slug: "project-3", title: "Проект: Гоночный агент", type: "project", path: "/courses/project-3", contextLinks: linksFor("project-3") },
    ],
  },
  {
    id: "stage-3",
    slug: "stage-3",
    title: "Продвинутый",
    description: "SAC, мультиагентные системы, curriculum learning, GAIL, деплой и архитектуры.",
    tag: "PRO",
    weeks: 8,
    lessons: [
      { id: "3-1", slug: "sac", title: "SAC — Soft Actor-Critic", type: "lesson", path: "/courses/3-1", contextLinks: linksFor("sac") },
      { id: "3-2", slug: "multi-agent", title: "MA-POCA и Self-Play", type: "lesson", path: "/courses/3-2", contextLinks: linksFor("multi-agent") },
      { id: "3-3", slug: "curriculum-learning", title: "Учебный план и рандомизация среды", type: "lesson", path: "/courses/3-3", contextLinks: linksFor("curriculum-learning") },
      { id: "3-4", slug: "gail", title: "Имитационное обучение (GAIL)", type: "lesson", path: "/courses/3-4", contextLinks: linksFor("gail") },
      { id: "3-5", slug: "onnx-deploy", title: "Деплой модели: ONNX-экспорт и интеграция в Unity-сборку", type: "lesson", path: "/courses/3-5", contextLinks: linksFor("onnx-deploy") },
      { id: "3-6", slug: "hyperopt", title: "Оптимизация гиперпараметров", type: "lesson", path: "/courses/3-6", contextLinks: linksFor("hyperopt") },
      { id: "3-7", slug: "nn-architectures", title: "Архитектуры нейросетей", type: "lesson", path: "/courses/3-7", contextLinks: linksFor("nn-architectures") },
      { id: "3-8", slug: "final-project-game", title: "Финальный проект", type: "lesson", path: "/courses/3-8", contextLinks: linksFor("final-project-game") },
      
    ],
  },
];

/** Первый проект завершает обязательный маршрут новичка. Остальные проекты остаются дополнительными. */
export function isLearningStep(lesson: Lesson) {
  return lesson.type === "lesson" || lesson.id === "p-1";
}

/** Total stats for the learning map */
export function getLearningMapStats() {
  const totalLessons = LEARNING_MAP.reduce((sum, s) => sum + s.lessons.filter(l => l.type === "lesson").length, 0);
  const totalProjects = LEARNING_MAP.reduce((sum, s) => sum + s.lessons.filter(l => l.type === "project").length, 0);
  const totalWeeks = LEARNING_MAP.reduce((sum, s) => sum + s.weeks, 0);
  return { stages: LEARNING_MAP.length, totalLessons, totalProjects, totalWeeks };
}
