import { useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Download, Target } from "lucide-react";
import { Link } from "react-router-dom";
import ExperimentJournal from "./ExperimentJournal";
import LessonLayout from "@/components/LessonLayout";
import SectionNav, { type SectionNavItem } from "@/components/SectionNav";
import Quiz from "@/components/Quiz";
import CyberCodeBlock from "@/components/CyberCodeBlock";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LEARNING_MAP } from "@/content/learningMap";
import { completeProject, isLessonComplete, markLessonComplete } from "@/lib/gamification";

export interface NoviceSection extends SectionNavItem {
  content: ReactNode;
}
export type NoviceQuestions = ComponentProps<typeof Quiz>["questions"];

interface Props {
  lessonId: string;
  duration: string;
  goal: string;
  sections: NoviceSection[];
  questions: NoviceQuestions;
  notebookUrl?: string;
  notebookHint?: string;
}

function CompleteLessonButton({ lessonId, project }: { lessonId: string; project: boolean }) {
  const [done, setDone] = useState(() => isLessonComplete(lessonId));
  useEffect(() => {
    if (project || done) return;
    const onScroll = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      if (height > 0 && window.scrollY / height >= 0.9) {
        markLessonComplete(lessonId);
        setDone(true);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [done, lessonId, project]);
  return (
    <Button disabled={done} className="h-auto min-h-10 whitespace-normal" onClick={() => {
      if (project) completeProject(lessonId);
      else markLessonComplete(lessonId);
      setDone(true);
    }}>
      <CheckCircle2 className="mr-2 h-4 w-4" />
      {done ? (project ? "Проект выполнен" : "Прочитано") : (project ? "Я проверил модель в Unity" : "Отметить как прочитанное")}
    </Button>
  );
}

export function LessonCode({ code, filename }: { code: string; filename: string }) {
  return <div>
    <CyberCodeBlock language="python" filename={filename}>{code}</CyberCodeBlock>
    <a className="inline-flex items-center gap-2 text-sm text-primary underline underline-offset-4"
      href={`data:text/x-python;charset=utf-8,${encodeURIComponent(code)}`} download={filename}>
      <Download className="h-4 w-4" /> Скачать {filename}
    </a>
  </div>;
}

export default function NoviceLesson({ lessonId, duration, goal, sections, questions, notebookUrl, notebookHint }: Props) {
  const lessons = LEARNING_MAP.flatMap(stage => stage.lessons);
  const index = lessons.findIndex(lesson => lesson.id === lessonId);
  const lesson = lessons[index];
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const number = lesson.type === "project" ? "П1" : lesson.id.replace("-", ".");
  const contextId = lesson.type === "project" ? lesson.slug : lessonId;
  const steps = LEARNING_MAP[0].lessons;
  const project = lesson.type === "project";
  const items = [{ id: "intro", label: "Цель" }, ...sections,
    { id: "journal", label: "Журнал" }, { id: "quiz", label: "Квиз" }];
  return (
    <LessonLayout lessonId={contextId} lessonTitle={lesson.title} lessonNumber={number}
      duration={duration} tags={["#практика"]} level={1} compactReferences
      difficulty={project ? "hard" : ["1-1", "1-5"].includes(lessonId) ? "easy" : "medium"}
      notebookUrl={notebookUrl} notebookHint={notebookHint}
      prevLesson={previous ? { path: previous.path, title: previous.title } : undefined}
      nextLesson={next ? { path: next.path, title: next.title } : undefined}>
      <SectionNav items={items} />
      <Card id="intro" className="scroll-mt-32 border-primary/30 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10">
        <CardContent className="p-6 md:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm text-primary">
            <span className="font-mono">Занятие {index + 1} из {steps.length}</span>
            <Link className="underline underline-offset-4" to={project ? "/courses#level-1" : steps[steps.length - 1].path}>
              {project ? "Карта раздела" : "Итоговый проект «Баланс в 3D»"}
            </Link>
          </div>
          <h2 id="intro-title" className="mb-3 flex items-center gap-2 text-xl font-bold text-foreground">
            <Target className="h-5 w-5 text-primary" /> Что сделаем
          </h2>
          <p className="leading-relaxed">{goal}</p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{lesson.practice?.start}</p>
        </CardContent>
      </Card>
      {sections.map((section) => (
        <motion.section key={section.id} id={section.id}
          className="scroll-mt-32 rounded-2xl border border-primary/15 bg-card/60 px-5 py-8 backdrop-blur-sm md:px-8"
          initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }} transition={{ duration: 0.3 }}>
          <h2 id={`${section.id}-title`} className="mb-5 text-2xl font-bold text-foreground">{section.label}</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed [overflow-wrap:anywhere] [&_strong]:text-foreground [&_code]:text-primary [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2">
            {section.content}
          </div>
        </motion.section>
      ))}
      <ExperimentJournal key={lesson.id} lesson={lesson} />
      <section id="quiz" className="scroll-mt-32">
        <h2 id="quiz-title" className="text-2xl font-bold text-foreground">Проверь себя</h2>
        <Quiz title="Короткий квиз по практике" questions={questions} lessonPath={lesson.path} />
      </section>
      <Card className="border-primary/30 bg-card/60">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-5 md:flex-row md:items-center">
          <p className="text-sm text-muted-foreground">{project ? "Подтвердите выполнение после проверки модели и подготовки отчёта." :
              "Прокрутка отмечает чтение. Результат практики запишите в журнал."}</p>
          <CompleteLessonButton lessonId={lesson.path} project={project} />
        </CardContent>
      </Card>
    </LessonLayout>
  );
}
