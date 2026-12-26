import { useState, useEffect } from "react";
import SEOHead from "@/components/SEOHead";
import { useUserRole } from "@/hooks/useUserRole";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  ArrowLeft,
  Lock,
  ChevronDown,
  BookOpen,
  FolderKanban,
  Clock,
  CheckCircle2,
  Circle,
  PlayCircle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getLevelCompletionPercent, getProgress } from "@/lib/gamification";
import LabPracticeSection from "@/components/LabPracticeSection";
import { MONETIZATION_ENABLED } from "@/config/monetization";
import { LEARNING_MAP, getLearningMapStats, isLearningStep } from "@/content/learningMap";

function countLabel(n: number, forms: [string, string, string]) {
  const form = new Intl.PluralRules("ru").select(n);
  return `${n} ${forms[form === "one" ? 0 : form === "few" ? 1 : 2]}`;
}

const levels = LEARNING_MAP.map((stage, index) => ({
  ...stage,
  tagColor: ["bg-primary/10 text-primary border-primary/30", "bg-secondary/20 text-secondary border-secondary/30",
    "bg-accent/10 text-accent border-accent/30"][index],
  accentColor: ["green", "purple", "orange"][index],
  lessonsCount: stage.lessons.filter(item => item.type === "lesson").length,
  projectsCount: stage.lessons.filter(item => item.type === "project").length,
  locked: stage.tag === "PRO",
}));
const { stages, totalLessons, totalProjects, totalWeeks } = getLearningMapStats();

const accentStyles: Record<string, { border: string; glow: string; line: string; dot: string; icon: string }> = {
  green: {
    border: "border-green-500/40 hover:border-green-500/70",
    glow: "hover:shadow-[0_0_25px_hsl(140_70%_45%/0.3)]",
    line: "bg-green-500",
    dot: "bg-green-500",
    icon: "text-green-400",
  },
  purple: {
    border: "border-secondary/40 hover:border-secondary/70",
    glow: "hover:shadow-glow-purple",
    line: "bg-secondary",
    dot: "bg-secondary",
    icon: "text-secondary",
  },
  orange: {
    border: "border-orange-500/40 hover:border-orange-500/70",
    glow: "hover:shadow-[0_0_25px_hsl(25_90%_50%/0.3)]",
    line: "bg-orange-500",
    dot: "bg-orange-500",
    icon: "text-orange-400",
  },
};

const statusLabels: Record<string, { label: string; icon: React.ReactNode }> = {
  locked: { label: "Заблокирован", icon: <Lock className="w-4 h-4" /> },
  in_progress: { label: "В процессе", icon: <PlayCircle className="w-4 h-4" /> },
  completed: { label: "Завершён", icon: <CheckCircle2 className="w-4 h-4" /> },
};

const Courses = () => {
  const { isAdmin } = useUserRole();
  const [openLevel, setOpenLevel] = useState<number | null>(0);
  const [, setTick] = useState(0);

  useEffect(() => {
    const handler = () => setTick((t) => t + 1);
    window.addEventListener("progress-updated", handler);
    return () => window.removeEventListener("progress-updated", handler);
  }, []);

  const userProgress = getProgress();
  const steps = levels.flatMap(level => level.lessons).filter(isLearningStep);
  const completed = new Set([...userProgress.completedLessons, ...userProgress.completedProjects]);
  const completedTotal = steps.filter(item => completed.has(item.path)).length;
  const progress = Math.min(100, Math.round((completedTotal / steps.length) * 100));

  return (
    <div className="min-h-screen bg-background">
      <SEOHead
        title="Курсы по RL: от новичка до продвинутого | Unity ML-Agents"
        description="Структурированные курсы по Reinforcement Learning: 3 уровня, 18+ уроков, практические проекты на PyTorch и Unity ML-Agents."
        path="/courses"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Course",
          "name": "Reinforcement Learning: полный курс",
          "description": "От основ до мультиагентных систем в Unity ML-Agents",
          "provider": { "@type": "Organization", "name": "RL Platform" },
          "hasCourseInstance": { "@type": "CourseInstance", "courseMode": "online" }
        }}
      />
      {/* Header */}
      <header className="border-b border-border/50 bg-card/50 backdrop-blur-sm sticky top-0 z-30">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              На главную
            </Link>
            <Link
              to="/algorithms"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Карта алгоритмов
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-3xl">
        {/* Title */}
        <div className="text-center mb-10 space-y-3">
          <h1 className="text-4xl md:text-5xl font-bold">
            <span className="bg-gradient-neon bg-clip-text text-transparent">Карта обучения</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            {countLabel(stages, ["уровень", "уровня", "уровней"])} · {countLabel(totalLessons, ["урок", "урока", "уроков"])} · {countLabel(totalProjects, ["проект", "проекта", "проектов"])} · ~{countLabel(totalWeeks, ["неделя", "недели", "недель"])}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-12 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Основные занятия · {completedTotal} из {steps.length}</span>
            <span className="text-primary font-semibold">{progress}%</span>
          </div>
          <Progress value={progress} className="h-3 bg-muted" />
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border" />

          <div className="space-y-8">
            {levels.map((level, index) => {
              // Монетизация выключена — уровни открыты всем; админ обходит замки всегда.
              const isLocked = MONETIZATION_ENABLED && !isAdmin && level.locked;
              const styles = accentStyles[level.accentColor];
              const percent = getLevelCompletionPercent(index);
              const status = isLocked ? statusLabels.locked : percent === 100 ? statusLabels.completed : statusLabels.in_progress;
              const isOpen = openLevel === index;

              return (
                <div key={index} id={`level-${index + 1}`} className="relative pl-16 scroll-mt-24">
                  {/* Timeline dot */}
                  <div
                    className={`absolute left-4 top-6 w-5 h-5 rounded-full border-2 border-background ${styles.dot} z-10`}
                  />

                  {/* Connector to next */}
                  {index < levels.length - 1 && (
                    <div
                      className={`absolute left-[1.45rem] top-10 w-0.5 h-[calc(100%+2rem)] ${
                        percent === 100 ? styles.line : "bg-border"
                      }`}
                    />
                  )}

                  <Collapsible open={isOpen} onOpenChange={() => setOpenLevel(isOpen ? null : index)}>
                    <CollapsibleTrigger asChild>
                      <Card
                        className={`bg-card/60 backdrop-blur-sm ${styles.border} ${styles.glow} transition-all duration-300 cursor-pointer`}
                      >
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between gap-4">
                            <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-xl font-bold text-foreground">
                                  Уровень {index + 1} — {level.title}
                                </h3>
                                {MONETIZATION_ENABLED && (
                                  <span
                                    className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${level.tagColor}`}
                                  >
                                    {level.tag}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                                <span className="flex items-center gap-1">
                                  <BookOpen className="w-3.5 h-3.5" />
                                  {countLabel(level.lessonsCount, ["урок", "урока", "уроков"])}
                                </span>
                                {level.projectsCount > 0 && <span className="flex items-center gap-1">
                                  <FolderKanban className="w-3.5 h-3.5" />
                                  {countLabel(level.projectsCount, ["проект", "проекта", "проектов"])}
                                </span>}
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3.5 h-3.5" />~{level.weeks} недель
                                </span>
                              </div>

                              {index === 0 && <p className="text-sm leading-relaxed text-muted-foreground">{level.description}</p>}
                              {/* Level progress bar */}
                              <div className="space-y-1">
                                <Progress value={percent} className="h-1.5 bg-muted" />
                                <p className="text-xs text-muted-foreground">{percent}% завершено</p>
                              </div>

                              <div className={`flex items-center gap-1.5 text-xs font-medium ${styles.icon}`}>
                                {status.icon}
                                {status.label}
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pt-1">
                              {isLocked && <Lock className="w-5 h-5 text-muted-foreground/50" />}
                              <ChevronDown
                                className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${
                                  isOpen ? "rotate-180" : ""
                                }`}
                              />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </CollapsibleTrigger>

                    <CollapsibleContent>
                      <div className="mt-2 ml-2 border-l-2 border-border pl-4 space-y-1.5 py-2">
                        {level.lessons.map((lesson, li) => {
                          const hasLink = !isLocked && lesson.path;
                          const inner = (
                            <div
                              className={`flex items-center gap-3 py-1.5 px-3 rounded-md text-sm transition-colors ${
                                isLocked
                                  ? "text-muted-foreground/50"
                                  : "text-muted-foreground hover:text-foreground hover:bg-muted/30 cursor-pointer"
                              }`}
                            >
                              {isLocked ? (
                                <Lock className="w-3.5 h-3.5 flex-shrink-0" />
                              ) : completed.has(lesson.path) ? (
                                <CheckCircle2 aria-label="Завершено" className="w-3.5 h-3.5 flex-shrink-0 text-primary" />
                              ) : (
                                <Circle className="w-3.5 h-3.5 flex-shrink-0" />
                              )}
                              <span className="min-w-0 [overflow-wrap:anywhere]">{lesson.type === "lesson" && `${lesson.id.replace("-", ".")} · `}{lesson.title}</span>
                              {lesson.type === "project" && (
                                <span className={`text-xs px-1.5 py-0.5 rounded border ${level.tagColor} ml-auto`}>
                                  Проект
                                </span>
                              )}
                            </div>
                          );
                          return hasLink ? (
                            <Link key={li} to={lesson.path!}>{inner}</Link>
                          ) : (
                            <div key={li}>{inner}</div>
                          );
                        })}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <Button variant="cyber" size="lg" asChild>
            <Link to={levels[0].lessons[0].path}>Начать обучение</Link>
          </Button>
        </div>
      {/* Практика: собранная среда лаборатории для этой темы. */}
      <LabPracticeSection contextKey="/courses" />

      </main>
    </div>
  );
};

export default Courses;
