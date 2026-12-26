import NoviceLesson from "@/components/novice/NoviceLesson";
import { SECTIONS, QUIZ_QUESTIONS } from "@/components/lesson-1-7/LessonContent";

export default function CourseLesson1_7() {
  return <NoviceLesson lessonId="1-7" duration="30–40 мин"
    goal="Сравним три способа исследовать среду и разберёмся, как PPO пробует разные наклоны платформы в Unity."
    sections={SECTIONS} questions={QUIZ_QUESTIONS} />;
}
