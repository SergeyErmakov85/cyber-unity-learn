import CyberCodeBlock from "@/components/CyberCodeBlock";
import Math from "@/components/Math";
import HubLink from "@/components/math-rl/HubLink";
import CrossLinkToLesson from "@/components/CrossLinkToLesson";
import { LessonCode, type NoviceSection, type NoviceQuestions } from "@/components/novice/NoviceLesson";
import { labUrl, NOVICE_LAB_REF } from "@/content/labEnvironments";
import verify from "@/content/novice/code/verify_e04.py?raw";

export const SECTIONS: NoviceSection[] = [
  { id: "task", label: "Что делает агент", content: <>
    <p><strong>Задача</strong> — научить платформу удерживать шар. Работа завершается демонстрацией в Unity без Python и измерением качества собственной модели. Готовая сцена и реализация PPO входят в лабораторию. Ваша работа — провести эксперимент, проверить перенос модели и объяснить результат.</p>
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="rounded-xl border border-border bg-background/40 p-4">
        <h3 className="font-semibold text-foreground">CartPole · уроки 1.5–1.6</h3>
        <p className="mt-2">Четыре числа на входе. Сеть оценивает два толчка. Выбираем один индекс. За каждый шаг получаем одно очко.</p>
      </div>
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
        <h3 className="font-semibold text-primary">E04 · проект</h3>
        <p className="mt-2">Восемь чисел на входе. Актор управляет двумя осями одновременно. За каждый шаг удержания получаем 0,1 очка. Для этой задачи обучаем новую сеть.</p>
      </div>
    </div>
    <p>Из предыдущих опытов возьмите способ описания среды, разделение обучения и проверки и привычку сохранять результаты. Файл <code>cartpole_dqn.pt</code> предназначен для другой задачи. Полная теория <HubLink to="/algorithms/ppo" fromPath="/courses/project-1" fromAnchor="task">PPO</HubLink> понадобится в следующем разделе.</p>
    <ul>
      <li><strong>Наблюдение.</strong> В <code>CollectObservations</code> идут компоненты поворота платформы Z и X, три координаты шара относительно платформы и три компоненты его скорости. Компоненты поворота взяты из кватерниона.</li>
      <li><strong>Действие.</strong> Первая команда управляет поворотом вокруг Z, вторая — вокруг X. Каждая лежит в диапазоне от −1 до 1. За шаг платформа поворачивается не более чем на два градуса по каждой оси.</li>
      <li><strong>Конец.</strong> Шаг с падением даёт −1 и завершает попытку. Если шар удержался все 1000 шагов, исход <code>Timeout</code> означает успех с наградой около 100.</li>
    </ul>
    <details><summary className="cursor-pointer font-medium text-primary">Предскажите награду за 800 успешных шагов и последующее падение</summary>
      <Math display>{String.raw`800 \cdot 0{,}1 - 1 = 79`}</Math>
      <p>Это результат одного эпизода. Для приёмки сравним средние по сериям. Посмотрите <a className="text-primary underline" target="_blank" rel="noopener noreferrer" href={labUrl("unity/MLAgentsLab/Assets/Envs/E04_BallBalance/Scripts/BallBalanceAgent.cs", NOVICE_LAB_REF)}>как начисляется награда в C#</a>.</p>
    </details>
  </> },
  { id: "unity", label: "1. Собрать сцену E04", content: <>
    <p>Сначала пройдите <CrossLinkToLesson lessonId="1-2" lessonPath="/courses/1-2#unity" lessonTitle="Установка окружения" lessonLevel={1}>подготовку Unity в 1.2</CrossLinkToLesson>. Откройте проект <code>unity/MLAgentsLab</code> в Unity <strong>6000.5.4f1</strong> и сцену <code>Assets/Envs/E04_BallBalance/Scenes/E04_BallBalance.unity</code>.</p>
    <p>Внутри TrainingArea выберите Platform. В Behavior Parameters проверьте имя <code>E04_BallBalance</code>, размер вектора 8, два непрерывных действия и отсутствие дискретных ветвей. Для обучения оставьте <strong>Default</strong>, поле Model пустым, у Decision Requester период 1. В сцене восемь арен.</p>
    <p>Закройте редактор. В Anaconda Prompt перейдите в <code>rl-course</code>. Выполняйте команды по одной и продолжайте только после успешного завершения предыдущей.</p>
    <CyberCodeBlock language="pseudo" filename="Anaconda Prompt">{`conda activate mlagents
python check_setup.py --unity
cd unity-ml-agents-lab
git rev-parse HEAD
python scripts/build_env.py E04_BallBalance`}</CyberCodeBlock>
    <p>Сверьте версию с <code>{NOVICE_LAB_REF}</code>. Дождитесь кода завершения 0 и файла <code>builds/E04_BallBalance/E04_BallBalance.exe</code>. Все дальнейшие команды выполняйте из <strong>корня лаборатории</strong>, где видны <code>scripts</code> и <code>configs</code>.</p>
  </> },
  { id: "training", label: "2. Обучить и оценить PPO", content: <>
    <p>Быстрая проверка запускает сборку автоматически. Вручную нажимать Play не нужно. Восемь арен собирают опыт параллельно. На протяжении 512 шагов они дают 4096 переходов для обновления сети.</p>
    <CyberCodeBlock language="pseudo" filename="Проверка связи">{`python scripts/train.py --config configs/E04_BallBalance__ppo.yaml --seed 0 --quick`}</CyberCodeBlock>
    <p><code>--quick</code> ограничивает бюджет до 10 000 шагов. Убедитесь, что сборка Unity подключилась и экспорт проверен. Низкая награда пока допустима. В лаборатории уже есть демонстрационный ONNX, быстрый запуск оставляет его на месте.</p>
    <p>Теперь выполните полный прогон. Он обновит файл модели в проекте. Если вы ранее обучали E04, сохраните нужный ONNX из прежнего каталога результатов.</p>
    <CyberCodeBlock language="pseudo" filename="Полное обучение">{`python scripts/train.py --config configs/E04_BallBalance__ppo.yaml --seed 0`}</CyberCodeBlock>
    <p>Бюджет — 100 000 шагов сбора. Каждые 20 000 шагов тренер оценивает политику без исследовательского шума в 20 эпизодах. Запишите первую и последнюю <code>Eval/Mean Reward</code>. Критерий — последняя средняя награда не ниже 80. Ранний максимум сам по себе недостаточен.</p>
    <p>В конце найдите <code>run_dir</code> и <code>eval_reward</code>. Каталог <code>results/E04_BallBalance/ppo/</code> содержит отдельные папки с датой, временем и seed. У полного запуска в <code>env_info.json</code> поле <code>quick</code> равно <code>false</code>. Рядом лежат <code>metrics.json</code>, <code>ckpt/final.pt</code> и <code>onnx/policy.onnx</code>.</p>
    <p>Для графика во втором Anaconda Prompt из корня лаборатории запустите</p>
    <CyberCodeBlock language="pseudo" filename="Второй терминал">{`conda activate mlagents
tensorboard --logdir results/E04_BallBalance/ppo`}</CyberCodeBlock>
    <p>Откройте <a href="http://localhost:6006" target="_blank" rel="noopener noreferrer" className="text-primary underline">TensorBoard</a>. В Scalars выберите только свой полный запуск и сохраните график <code>Eval/Mean Reward</code>. Если кривая сразу высока, так и опишите наблюдение. Итоговый балл и рост награды — разные вопросы.</p>
  </> },
  { id: "model", label: "3. Проверить собственный ONNX", content: <>
    <p>Полное обучение копирует проверенный граф актора в <code>Assets/Envs/E04_BallBalance/Models/E04_BallBalance_ppo.onnx</code>. Критик нужен при обучении. При запуске в Unity достаточно актора.</p>
    <p>Скачайте файл ниже в <strong>rl-course</strong>, рядом с папкой лаборатории. В первом терминале из корня лаборатории выполните <code>python ../verify_e04.py --inspect</code>. Скрипт проверит последний по времени прогон, размеры входа и выхода, финальную оценку и побайтовое совпадение ONNX.</p>
    <LessonCode code={verify} filename="verify_e04.py" />
    <ol>
      <li>После сообщения о совпадении моделей откройте сцену. Выделите объекты Platform на всех аренах. В Behavior Parameters перетащите <code>E04_BallBalance_ppo.onnx</code> в Model и выберите <strong>Inference Only</strong>.</li>
      <li>При остановленном тренере нажмите Play. Понаблюдайте за корректировками наклона. Сделайте снимок Game и Inspector с видимыми Model и Behavior Type.</li>
      <li>Остановите Play. Закройте редактор без сохранения изменений сцены, чтобы оставить её готовой к повторному обучению.</li>
    </ol>
    <CyberCodeBlock language="pseudo" filename="Проверка из корня лаборатории">{`python ../verify_e04.py`}</CyberCodeBlock>
    <p>Скрипт передаст фактическую оценку Python в <code>scripts/check_inference.py</code>. Тот заново соберёт отдельную сцену с моделью и запишет результат 20 эпизодов в <code>results/E04_BallBalance/inference_check.json</code>. При успехе копия данных вместе с обеими оценками останется в <code>e04_report.json</code> внутри папки прогона.</p>
  </> },
  { id: "practice", label: "4. Защитить проект", content: <>
    <p><strong>Проверка пройдена</strong>, если выполнены все три условия.</p>
    <ol>
      <li>После полного прогона средняя награда Python не ниже 80. Экспорт совпадает с моделью в Unity.</li>
      <li>Unity завершила все 20 эпизодов без прерывания проверки. Средняя награда в Unity тоже не ниже 80.</li>
      <li>Отношение средней награды Unity к средней награде Python не меньше 0,8.</li>
    </ol>
    <p>Пример для самопроверки. При оценках 90 в Python и 75 в Unity их отношение около 0,83. Штатная проверка отношения пройдёт, но вторая оценка ниже порога проекта. Поэтому смотрите и на итог <code>verify_e04.py</code>.</p>
    <details className="rounded-xl border border-border p-4">
      <summary className="cursor-pointer font-semibold text-primary">Если один из этапов не прошёл</summary>
      <ul className="mt-3">
        <li><strong>Нет сборки.</strong> Проверьте версию и путь Unity, закрыт ли редактор, есть ли ошибки в <code>build.log</code>.</li>
        <li><strong>Нет связи с Unity.</strong> Не запускайте две тренировки на одном порту. Проверьте файл EXE и Behavior Type исходной сцены, затем повторите короткую проверку.</li>
        <li><strong>Финальная оценка ниже 80.</strong> Сверьте бюджет и конфиг с исходными. Повторите полный запуск с <code>--seed 1</code>. Запишите обе попытки и проверяйте последний экспорт.</li>
        <li><strong>Не совпал ONNX.</strong> Сверьте имя прогона, путь копирования и результат верификации. Не запускайте другое обучение между экспортом и проверкой.</li>
        <li><strong>Платформа неподвижна.</strong> Проверьте Model, Inference Only, Decision Period и порядок восьми наблюдений. Для автоматического запуска см. <code>logs-infbuild.log</code> и <code>logs-inference-player.log</code>.</li>
        <li><strong>Истёк срок проверки.</strong> Поле <code>timed_out</code> в JSON означает прерванную серию. Это отличается от успешного исхода отдельного эпизода <code>Timeout</code>.</li>
      </ul>
    </details>
    <p><strong>К сдаче</strong> подготовьте журнал ниже, снимок Unity, график TensorBoard, а также <code>metrics.json</code>, <code>env_info.json</code>, <code>onnx/policy.onnx</code> и <code>e04_report.json</code> из одного прогона.</p>
    <p>На защите покажите, где задан порядок восьми наблюдений, объясните отличие команд платформы от двух оценок DQN и назовите проверку, которая исключает подмену вашей модели готовым примером.</p>
    <p className="text-sm">Для сверки используйте <a className="text-primary underline" href={labUrl("docs/envs/E04_BallBalance.md", NOVICE_LAB_REF)} target="_blank" rel="noopener noreferrer">описание E04</a> и <a className="text-primary underline" href={labUrl("configs/E04_BallBalance__ppo.yaml", NOVICE_LAB_REF)} target="_blank" rel="noopener noreferrer">конфигурацию PPO</a> той же версии лаборатории.</p>
  </> },
];

export const QUIZ_QUESTIONS: NoviceQuestions = [
  { question: "Что подтверждает успешный запуск с --quick?", options: ["Связь со сборкой и работу короткого обучения", "Готовность модели к сдаче", "Проверку 20 эпизодов в Unity без Python"], correctIndex: 0, explanation: "Сокращённый запуск проверяет процесс и оставляет прежний файл модели в Unity." },
  { question: "Почему нельзя использовать выход CartPole DQN как действие платформы?", options: ["Мешает расширение файла", "В Unity нельзя использовать PyTorch", "Оценки двух альтернатив не задают два одновременных наклона"], correctIndex: 2, explanation: "Другая задача требует другого входа, смысла выходов и обучения в своей среде." },
  { question: "Как запустить собственную модель без Python-тренера?", options: ["Убрать запрос решений", "Назначить проверенный ONNX и выбрать Inference Only", "Повторить --quick"], correctIndex: 1, explanation: "Граф актора рассчитывает команды прямо в Unity. Компонент Decision Requester продолжает запрашивать решения." },
  { question: "Python получил 95, Unity — 78 за полную серию. Что показала проверка?", options: ["Проект готов, отношение выше 0,8", "Оценка Unity ниже порога проекта", "Нужно взять максимальную награду вместо средней"], correctIndex: 1, explanation: "Сравните каждое среднее с 80 отдельно. Высокого отношения двух оценок недостаточно." },
  { question: "В отчёте 20 исходов Timeout и timed_out равен false. Что произошло?", options: ["Шар удержался до лимита во всех попытках", "Серия оборвалась", "Не хватило времени собрать сцену"], correctIndex: 0, explanation: "Timeout описывает отдельный эпизод. Поле timed_out сообщает, была ли прервана вся автоматическая проверка." },
];
