import NoviceLesson from "@/components/novice/NoviceLesson";
import { SECTIONS, QUIZ_QUESTIONS } from "@/components/project-1/LessonContent";

export default function CourseProject1() {
  return <NoviceLesson lessonId="p-1" duration="90–120 мин + время обучения"
    goal="Обучим платформу удерживать шар, перенесём свою модель в Unity и сравним её результат с оценкой в Python на 20 эпизодах."
    sections={SECTIONS} questions={QUIZ_QUESTIONS} />;
}
