import Math from "@/components/Math";
import CrossLinkToLesson from "@/components/CrossLinkToLesson";
import HubLink from "@/components/math-rl/HubLink";
import { LessonCode, type NoviceSection, type NoviceQuestions } from "@/components/novice/NoviceLesson";
import code from "@/content/novice/code/q_learning_frozen_lake.py?raw";

export const SECTIONS: NoviceSection[] = [
  { id: "q-table", label: "Что хранит Q-таблица", content: <>
    <p>В RoomBot мы могли заранее узнать обо всех исходах действия. Здесь доступен только сделанный шаг. Как агент узнает, что первый ход полезен, если награду выдадут через несколько ходов?</p>
    <p>В <strong>FrozenLake 4×4</strong> агент идёт от старта к цели, избегая прорубей. Состояние — номер клетки от 0 до 15, действия — влево (0), вниз (1), вправо (2), вверх (3). Цель даёт +1, остальные переходы 0; цель и прорубь завершают эпизод.</p>
    <p>Строки <strong>Q-таблицы</strong> соответствуют 16 клеткам, столбцы — четырём действиям. Ячейка оценивает будущую награду за выбор действия. В примере <code>is_slippery=False</code>: действие выполняется без скольжения.</p>
    <p>Это <strong>value-based метод</strong>: обучаем Q-оценки, а действие выбираем по ним. Вспомнить различия можно в <CrossLinkToLesson lessonId="1-3" lessonPath="/courses/1-3#value-vs-policy" lessonTitle="Value-based и policy-based на примере RoomBot" lessonLevel={1}>разделе урока 1.3</CrossLinkToLesson>.</p>
    <p><strong>Epsilon-greedy:</strong> с вероятностью <Math display={false}>{String.raw`\enfPar{\varepsilon}`}</Math> выбираем случайное действие, иначе — действие с максимальным Q. В начале исследуем, затем уменьшаем случайность.</p>
  </> },
  { id: "q-update", label: "Одно правило обновления", content: <>
    <Math display>{String.raw`\enfOp{Q}(\enfVar{s},a) \leftarrow \enfOp{Q}(\enfVar{s},a) + \enfPar{\alpha}\bigl[\enfTgt{r} + \enfPar{\gamma}(1-d)\max_{a'}\enfOp{Q}(\enfVar{s}',a') - \enfOp{Q}(\enfVar{s},a)\bigr]`}</Math>
    <p>Обновляем только посещённую пару. <strong>Скорость обучения</strong> <Math display={false}>{String.raw`\enfPar{\alpha}`}</Math> задаёт долю исправления ошибки; <strong>дисконт</strong> <Math display={false}>{String.raw`\enfPar{\gamma}`}</Math> — вклад будущей награды. Флаг <code>d</code> равен 1 при <code>terminated</code>.</p>
    <p>Проследите два обновления. При первом входе в цель из клетки 14 будущих наград уже нет. Начальная оценка равна нулю.</p>
    <Math display>{String.raw`\enfOp{Q}(14,2) \leftarrow 0 + \enfPar{0{,}8} (\enfTgt{1} - 0) = 0{,}8`}</Math>
    <p>При следующем посещении перехода из 13 вправо в 14 награда за шаг нулевая. Предположим, что оценка этого перехода ещё нулевая, а лучший выход из 14 уже оценён в 0,8. Предскажите результат.</p>
    <details><summary className="cursor-pointer text-primary">Проверить второй расчёт</summary>
      <Math display>{String.raw`\enfOp{Q}(13,2) \leftarrow 0 + \enfPar{0{,}8} (0 + \enfPar{0{,}95} \cdot 0{,}8 - 0) = 0{,}608`}</Math>
      <p>Так при повторных проходах информация о цели распространяется к старту. В одной попытке предыдущая пара сама не пересчитывается.</p>
    </details>
    <p><code>terminated</code> — настоящий конец задачи: будущую ценность обнуляем. <code>truncated</code> — остановка по лимиту шагов: завершаем цикл, сохраняя будущую оценку, если нет одновременного <code>terminated</code>. См. <a className="text-primary underline" href="https://gymnasium.farama.org/tutorials/gymnasium_basics/handling_time_limits/" target="_blank" rel="noopener noreferrer">разбор лимита в Gymnasium</a>. <HubLink to="/math-rl/module-5" anchor="глава-5" fromPath="/courses/1-4" fromAnchor="q-update">Подробности уравнения Беллмана</HubLink>.</p>
  </> },
  { id: "code", label: "Обучить и проверить", content: <>
    <p>Скачайте файл в <code>rl-course</code>. Найдите <code>env.reset()</code> для старта попытки и <code>env.step(action)</code> для шага. Последний возвращает следующую клетку, награду, два признака завершения и служебную информацию.</p>
    <LessonCode code={code} filename="q_learning_frozen_lake.py" />
    <p>Запуск: <code>python q_learning_frozen_lake.py</code>. После 2000 обучающих эпизодов код проводит 100 отдельных проверочных попыток, выбирая лучшие действия без обновления таблицы.</p>
  </> },
  { id: "practice", label: "Задание и проверка", content: <>
    <ol>
      <li>Сначала выполните <code>python q_learning_frozen_lake.py --episodes 100</code>. Запишите число успехов, первую строку таблицы и маршрут.</li>
      <li>Выполните <code>python q_learning_frozen_lake.py</code> с полным бюджетом. Сравните результаты и файлы <code>frozen_lake_q_100.npy</code> и <code>frozen_lake_q_2000.npy</code>.</li>
      <li>Проверьте, совпало ли первое действие с максимумом строки 0. При равенстве <code>argmax</code> возвращает первый максимум. Из-за округления в печати две разные оценки могут выглядеть одинаково.</li>
    </ol>
    <p><strong>Готово, если</strong> при полном бюджете агент дошёл до цели 100 раз из 100 и вы можете объяснить положительную оценку хода без награды. При сбое проверьте <code>is_slippery=False</code>, исследование и обработку конца эпизода.</p>
    <p>Такая проверка подтверждает один путь на фиксированном льду. Могут сработать оба бюджета. В следующей задаче начальные условия будут различаться и мы измерим разброс.</p>
  </> },
];
export const QUIZ_QUESTIONS: NoviceQuestions = [
  { question: "Каков размер Q-таблицы для FrozenLake 4×4 с четырьмя действиями?", options: ["16×4", "4×4", "16×16"], correctIndex: 0, explanation: "Шестнадцать строк соответствуют клеткам. Четыре столбца хранят оценки направлений." },
  { question: "Старая Q=0, награда за вход в цель +1, alpha=0.8. Чему равна новая Q?", options: ["1.8", "0", "0.8"], correctIndex: 2, explanation: "При входе в цель будущая ценность равна нулю. Берём 80% разницы между единицей и нулём." },
  { question: "Как проверять выученную таблицу?", options: ["Только по числу обучающих эпизодов", "Случайными действиями", "Лучшими действиями без изменения таблицы"], correctIndex: 2, explanation: "Фиксированная таблица показывает качество уже найденной стратегии." },
  { question: "Зачем сравнивать строки таблиц, если оба бюджета дали 100 побед?", options: ["Это доказывает, что нужен ровно один эпизод", "На фиксированной карте разные оценки могут давать успешные маршруты", "Таблицы обязаны совпасть"], correctIndex: 1, explanation: "Одинаковое число успехов ничего не говорит о точности оценки остальных ходов." },
];
