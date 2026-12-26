import comparison from "@/content/novice/code/compare_cartpole.py?raw";
import Math from "@/components/Math";
import CrossLinkToLesson from "@/components/CrossLinkToLesson";
import HubLink from "@/components/math-rl/HubLink";
import { LessonCode, type NoviceSection, type NoviceQuestions } from "@/components/novice/NoviceLesson";
import code from "@/content/novice/code/dqn_cartpole.py?raw";

export const SECTIONS: NoviceSection[] = [
  { id: "dqn", label: "От таблицы к нейросети", content: <>
    <p>У CartPole непрерывные наблюдения: отдельных строк для всех возможных состояний не перечислить. <strong>DQN</strong> заменяет Q-таблицу сетью: четыре числа на входе, две оценки действий на выходе. Лучшее действие — индекс большей оценки.</p>
    <p>DQN остаётся <strong>value-based методом</strong>: выходы сети — Q-оценки, а не вероятности действий. Сравнение с явным обучением политики — в <CrossLinkToLesson lessonId="1-3" lessonPath="/courses/1-3#value-vs-policy" lessonTitle="Value-based и policy-based на примере RoomBot" lessonLevel={1}>уроке 1.3</CrossLinkToLesson>.</p>
    <ul><li><strong>Replay Buffer</strong> хранит переходы. Случайная выборка из буфера позволяет учиться не только на соседних шагах.</li>
      <li><strong>Целевая сеть</strong> — копия обучаемой сети. В нашем примере её веса обновляются каждые <strong>250 шагов среды</strong>.</li>
      <li><strong>Epsilon-greedy</strong> выбирает случайное действие с некоторой вероятностью; она уменьшается по эпизодам до 0,05.</li></ul>
    <p><HubLink to="/pytorch/cheatsheet" anchor="nn" fromPath="/courses/1-6" fromAnchor="dqn">Устройство nn.Module</HubLink> и <HubLink to="/algorithms/dqn" fromPath="/courses/1-6" fromAnchor="dqn">расширенный разбор DQN</HubLink> — справка по желанию.</p>
  </> },
  { id: "target", label: "Что именно обучается", content: <>
    <Math display>{String.raw`\enfTgt{y} = \enfTgt{r} + \enfPar{\gamma}(1-d)\max_{a'}\enfOp{Q}_{\mathrm{target}}(\enfVar{s}',a')`}</Math>
    <p>Сеть приближает Q выбранного действия к этой цели. <code>d</code> означает <code>terminated</code>; при остановке по лимиту <code>truncated</code> будущую оценку сохраняем. Дисконт в коде 0,99.</p>
    <p>Рассмотрим шаг с наградой 1 и лучшей будущей оценкой 10. Если тележка вышла за границу, цель равна 1. Если сработал только внешний лимит, в этом примере получим другую цель.</p>
    <Math display>{String.raw`\enfTgt{y}_{\mathrm{limit}} = 1 + \enfPar{0{,}99}\cdot 10 = 10{,}9`}</Math>
    <p>Вход сети — 64 наблюдения по четыре числа. Два скрытых слоя по 64 нейрона с ReLU преобразуют их в 64 пары оценок. Для ошибки нужны только 64 оценки фактически выполненных действий.</p>
    <p><code>policy(states)</code> возвращает оценки двух действий для каждого элемента выборки. <code>gather(1, actions)</code> берёт оценку только выполненного действия. Цель вычисляется через <code>target_net</code> внутри <code>torch.no_grad()</code>.</p>
    <p><strong>Huber Loss</strong> (<code>smooth_l1_loss</code>) измеряет ошибку с меньшим влиянием больших отклонений. <code>clip_grad_norm_</code> ограничивает норму градиента значением 1. Затем <code>optimizer.step()</code> действительно меняет веса.</p>
  </> },
  { id: "code", label: "Один полный DQN", content: <>
    <p>Перед запуском найдите три места в <code>train</code>. Сначала переход попадает в <code>memory</code>. Когда их накопится 1000, сеть начинает учиться на случайных выборках по 64 перехода. Оптимизатор Adam делает шаг с темпом обучения 0,0005. Отдельно <code>evaluate</code> проверяет стратегию без случайных действий.</p>
    <LessonCode code={code} filename="dqn_cartpole.py" />
    <p>Из <code>rl-course</code> выполните <code>python dqn_cartpole.py --episodes 600 --seed 42</code>. Это верхняя граница числа эпизодов. Обучение на CPU может занять несколько минут.</p>
    <ul>
      <li><strong>Обучение.</strong> Старты 42–641. Веса меняются. <code>train</code> показывает среднюю награду последних 50 попыток с исследованием.</li>
      <li><strong>Отбор.</strong> Каждые 50 эпизодов и в конце запуска сеть проверяется на стартах 10000–10049. По среднему <code>eval</code> программа запоминает лучшие веса. Если оценка достигла 490, обучение заканчивается раньше.</li>
      <li><strong>Итоговый тест.</strong> Лучшие веса загружаются из <code>cartpole_dqn.pt</code> в новую сеть. На стартах 20000–20099 из прошлого занятия модель действует без исследования. Веса уже зафиксированы.</li>
    </ul>
    <p>История обучения записана в <code>cartpole_train_returns.npy</code>, тестовые награды и номера стартов — в <code>cartpole_dqn.npz</code>. Если хотите изменить настройки, выбирайте их по данным отбора. Оставьте тест до принятия решения.</p>
  </> },
  { id: "practice", label: "Задание и проверка", content: <>
    <ol><li>В <code>rl-course</code> должны лежать оба файла <code>.npz</code>. Если остался только старый файл <code>.npy</code>, повторите запуск новых примеров 1.5 и 1.6.</li>
      <li>Скачайте и выполните <code>python compare_cartpole.py</code>. Скрипт проверит совпадение стартов и сохранит график <code>cartpole_comparison.png</code>.</li>
      <li>Запишите разность средних и число побед DQN. Назовите причину, по которой последняя строка <code>train</code> может быть хуже результата загруженной модели.</li></ol>
    <LessonCode code={comparison} filename="compare_cartpole.py" />
    <p><strong>Готово, если</strong> вы сравнили 100 пар и можете объяснить результат. Положительная разность означает преимущество DQN в среднем на этих стартах. Дополнительная цель — среднее не ниже 475. Один запуск не гарантирует такой результат.</p>
    <details><summary className="cursor-pointer font-medium text-primary">Что проверить, если обучение не помогло</summary>
      <p>Проверьте, что буфер успел набрать 1000 переходов, обновления градиента выполняются и целевая сеть получает копию каждые 250 шагов. Сравните <code>train</code> и <code>eval</code>. Если падают оба, проверьте маску <code>terminated</code> и темп обучения. Меняйте по одной настройке.</p>
    </details>
    <p>В следующем занятии разберём, зачем DQN иногда игнорировал свой лучший прогноз и делал случайный ход.</p>
  </> },
];
export const QUIZ_QUESTIONS: NoviceQuestions = [
  { question: "Что выдаёт Q-сеть в этом примере?", options: ["Две оценки действий по четырём наблюдениям", "Только награду за последний шаг", "Два непрерывных угла поворота"], correctIndex: 0, explanation: "Каждый выход оценивает один возможный толчок тележки." },
  { question: "Как часто обновляется целевая сеть в коде урока?", options: ["Каждый эпизод", "Никогда", "Каждые 250 шагов среды"], correctIndex: 2, explanation: "Счётчик steps меняется при каждом действии и сохраняется между эпизодами." },
  { question: "Какой флаг обнуляет будущую ценность в TD-цели?", options: ["Наличие награды +1", "Только terminated", "Любой конец, включая truncated"], correctIndex: 1, explanation: "У внешнего лимита состояние остаётся пригодным для оценки продолжения." },
  { question: "По каким результатам выбираются веса для сохранения?", options: ["По среднему на 50 эпизодах отбора", "По лучшему из 100 итоговых тестов", "По последней награде обучения"], correctIndex: 0, explanation: "Отдельная выборка для отбора оставляет итоговый тест независимым от выбора весов." },
];
