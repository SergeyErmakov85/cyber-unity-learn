import CyberCodeBlock from "@/components/CyberCodeBlock";
import { LessonCode, type NoviceSection, type NoviceQuestions } from "@/components/novice/NoviceLesson";
import code from "@/content/novice/code/cartpole_random.py?raw";

export const SECTIONS: NoviceSection[] = [
  { id: "cartpole", label: "Что нужно знать о CartPole", content: <>
    <p>В задаче <a href="https://gymnasium.farama.org/environments/classic_control/cart_pole/" className="text-primary underline" target="_blank" rel="noopener noreferrer">CartPole-v1</a> на тележке стоит шест. Агент толкает тележку влево или вправо, чтобы шест оставался вертикальным.</p>
    <ul><li><strong>Наблюдение:</strong> четыре числа — позиция и скорость тележки, угол и угловая скорость шеста.</li>
      <li><strong>Действия:</strong> 0 — влево, 1 — вправо.</li>
      <li><strong>Награда:</strong> +1 за каждый шаг. В <code>CartPole-v1</code> максимум 500 за эпизод.</li>
      <li><strong>Конец:</strong> шест отклонился больше примерно 12° или тележка ушла дальше 2,4 от центра; отдельный лимит — 500 шагов.</li></ul>
    <p>Здесь запускаем <strong>случайного агента</strong>: он не обучается. Его средняя награда будет исходной точкой сравнения для DQN в уроке 1.6.</p>
  </> },
  { id: "gymnasium", label: "Один шаг Gymnasium", content: <>
    <CyberCodeBlock language="python" filename="gymnasium_api.py">{`import gymnasium as gym
env = gym.make("CartPole-v1")
observation, info = env.reset(seed=42)
print("До толчка", observation)
action = 1
observation, reward, terminated, truncated, info = env.step(action)
print("После", observation, reward, terminated, truncated)
env.close()`}</CyberCodeBlock>
    <p><code>reset</code> начинает эпизод, <code>step</code> выполняет действие. <code>terminated</code> означает конец по правилам задачи, <code>truncated</code> — остановку по ограничению времени. Здесь оба флага обычно ложны. Снова запустите пример с тем же стартом и <code>action = 0</code>. Сравните скорости после двух толчков. Зачем нужно сообщать агенту угловую скорость, если он уже знает угол?</p>
    <p>Если библиотека ещё не установлена, выполните в среде курса <code>python -m pip install "gymnasium[classic-control]==0.29.1"</code>.</p>
  </> },
  { id: "baseline", label: "Случайный агент за 100 эпизодов", content: <>
    <p>Параметр <code>seed</code> задаёт начальное состояние генератора случайных чисел. Для сравнения двух агентов возьмём 100 одинаковых для обоих стартов с номерами от 20000 до 20099. Генератор случайных действий настроим отдельно.</p>
    <LessonCode code={code} filename="cartpole_random.py" />
    <p>Запуск: <code>python cartpole_random.py</code>. Результат — средняя награда и её разброс, а также файл <code>cartpole_random.npz</code>. В файле сохранены массивы <code>seeds</code> и <code>returns</code>. Число после знака ± показывает стандартное отклонение наград между эпизодами.</p>
  </> },
  { id: "practice", label: "Задание и проверка", content: <>
    <ol><li>Скачайте файл в <code>rl-course</code>. Запустите 100 эпизодов. Запишите среднее и стандартное отклонение. Проверьте, что для каждого старта сохранён один результат.</li>
      <li>В выводе найдите четыре числа первого наблюдения. Опишите, как изменится задача, если агент перестанет видеть скорость тележки.</li>
      <li>По желанию посмотрите один эпизод на компьютере с графическим интерфейсом командой <code>python cartpole_random.py --watch</code>. Просмотр не перезаписывает данные.</li></ol>
    <p><strong>Готово, если:</strong> все 100 попыток завершаются, результат сохранён, а вы можете объяснить, какие данные получает агент и почему случайные действия не удерживают шест надолго. Нейросеть и обучение добавим в следующем уроке.</p>
  </> },
];
export const QUIZ_QUESTIONS: NoviceQuestions = [
  { question: "Каковы размеры наблюдения и набора действий CartPole-v1?", options: ["4 числа и 2 действия", "2 числа и 4 действия", "8 чисел и 2 непрерывных действия"], correctIndex: 0, explanation: "Два положения и две скорости описывают состояние. Для управления выбирают направление толчка." },
  { question: "Когда нужно закончить текущий эпизод в Gymnasium?", options: ["При terminated или truncated", "Только при нулевой награде", "Только при terminated"], correctIndex: 0, explanation: "И падение, и лимит требуют нового reset. Для вычисления цели обучения эти события обрабатываются по-разному." },
  { question: "Зачем запускать случайного агента?", options: ["Чтобы добиться 500 очков", "Чтобы обучить нейросеть", "Чтобы получить исходный результат для сравнения"], correctIndex: 2, explanation: "Так можно проверить, добавило ли обучение что-то к выбору наугад в тех же условиях." },
  { question: "Как честно сравнить DQN и случайного агента?", options: ["Выбрать лучшую попытку DQN", "Дать обоим одинаковые тестовые старты и лимит шагов", "Увеличить лимит только для DQN"], correctIndex: 1, explanation: "Парное сравнение уменьшает влияние различий в стартовых состояниях." },
];
