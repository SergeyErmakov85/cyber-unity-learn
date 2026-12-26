import { useState } from "react";
import { Download, NotebookPen } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LEARNING_MAP, type Lesson } from "@/content/learningMap";

const steps = LEARNING_MAP[0].lessons;
const keyFor = (lesson: Lesson) => `rl-novice-journal-v1:${lesson.slug}`;

function readNote(lesson: Lesson) {
  try {
    return localStorage.getItem(keyFor(lesson)) ?? "";
  } catch {
    return "";
  }
}

export default function ExperimentJournal({ lesson }: { lesson: Lesson }) {
  const [note, setNote] = useState(() => readNote(lesson));
  const [saveFailed, setSaveFailed] = useState(false);

  function update(value: string) {
    setNote(value);
    try {
      localStorage.setItem(keyFor(lesson), value);
      setSaveFailed(false);
    } catch {
      setSaveFailed(true);
    }
  }

  function download() {
    const entries = steps.map((item, i) => {
      const value = item.id === lesson.id ? note : readNote(item);
      return [
        `## ${i + 1}. ${item.title}`,
        item.practice?.prompt,
        value.trim() || "_Запись пока не сделана._",
      ].join("\n\n");
    });
    const report = ["# Журнал экспериментов · Баланс в 3D", ...entries].join("\n\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([report + "\n"], { type: "text/markdown;charset=utf-8" }));
    link.download = "RL_Journal.md";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <section id="journal" className="scroll-mt-32 rounded-2xl border border-primary/25 bg-card/60 p-5 sm:p-7">
      <h2 id="journal-title" className="flex items-center gap-3 text-xl font-bold">
        <NotebookPen className="h-5 w-5 shrink-0 text-primary" /> Журнал экспериментов
      </h2>
      <label htmlFor="experiment-note" className="mt-4 block text-sm leading-relaxed">
        {lesson.practice?.prompt}
      </label>
      <textarea id="experiment-note" rows={4} value={note}
        placeholder="Запишите результат и свой вывод…"
        onChange={event => update(event.target.value)}
        className="mt-3 w-full rounded-lg border border-border bg-background/70 p-3 text-base text-foreground focus-visible:outline-primary"
        aria-describedby="journal-hint" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-sm text-xs leading-relaxed text-muted-foreground" id="journal-hint" role="status">
          {saveFailed ? "Запись не сохранилась. Скачайте журнал перед переходом."
            : "Записи остаются в этом браузере на этом устройстве. В файл войдут все занятия, включая незаполненные вопросы."}
        </p>
        <Button type="button" variant="outline" onClick={download}>
          <Download className="mr-2 h-4 w-4" /> Скачать журнал (.md)
        </Button>
      </div>
      {lesson.type === "project" && (
        <details className="mt-4 border-t border-border pt-4 text-sm">
          <summary className="cursor-pointer text-primary">Просмотреть записи перед сдачей</summary>
          {steps.slice(0, -1).map(item => (
            <div key={item.id} className="mt-4 space-y-1">
              <Link to={`${item.path}#journal`} className="font-medium underline underline-offset-4">{item.title}</Link>
              <p className="whitespace-pre-wrap text-muted-foreground [overflow-wrap:anywhere]">{readNote(item).trim() || "Записи пока нет"}</p>
            </div>
          ))}
        </details>
      )}
    </section>
  );
}
