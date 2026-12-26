import CyberCodeBlock from "@/components/CyberCodeBlock";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LessonCode, type NoviceSection, type NoviceQuestions } from "@/components/novice/NoviceLesson";
import checkSetup from "@/content/novice/code/check_setup.py?raw";
import { LAB_REPO, NOVICE_LAB_REF } from "@/content/labEnvironments";

export const SECTIONS: NoviceSection[] = [
  { id: "requirements", label: "Что устанавливаем", content: <>
    <p>Сначала выполните шаги 1 и 2, затем проверьте Python. Этого достаточно для занятий 1.3–1.7. На компьютере для итогового проекта выполните ещё шаг 3 и проверку с флагом <code>--unity</code>. Закладывайте дополнительное время на загрузку редактора и первый импорт.</p>
    <p>Для Python-заданий нужны conda, Python 3.10.12, PyTorch 2.2.1, NumPy, Gymnasium и Matplotlib. Для итогового проекта — Unity и библиотека ML-Agents. <strong>GPU для начальных заданий не требуется.</strong></p>
    <p>Python-примеры можно выполнять в Windows, macOS или Linux. Готовые скрипты сборки и проверки проекта E04 рассчитаны на <strong>Windows x64</strong>; для него используем эту платформу. Для проекта также понадобятся Git с Git LFS, место для редактора и сборки и доступ к интернету при установке. Если работаете на другой ОС, заранее выберите Windows-компьютер для финала.</p>
    <p>Зафиксированная связка проекта: Python <strong>3.10.12</strong>, <a className="text-primary underline" target="_blank" rel="noopener noreferrer" href="https://docs.pytorch.org/get-started/previous-versions/">PyTorch</a> <strong>2.2.1</strong>, Python-пакеты ML-Agents из <strong>release_23_tag</strong>, NumPy <strong>1.23.5</strong>. Unity берём версии <strong>6000.5.4f1</strong> из файла версии лаборатории; её пакеты уже записаны в проекте.</p>
  </> },
  { id: "conda-env", label: "1. Создать среду", content: <>
    <p>Установите <a href="https://www.anaconda.com/download" target="_blank" rel="noopener noreferrer" className="text-primary underline">Anaconda</a> для своей ОС. В Windows откройте <strong>Anaconda Prompt</strong>, в macOS/Linux — терминал с доступной командой <code>conda</code>. Для проекта установите Git с <a href="https://git-scm.com/install/" target="_blank" rel="noopener noreferrer" className="text-primary underline">официальной страницы</a>.</p>
    <CyberCodeBlock language="pseudo" filename="Терминал">{`conda create -n mlagents python=3.10.12 -y
conda activate mlagents
python --version
python -m pip install --upgrade pip
mkdir rl-course
cd rl-course`}</CyberCodeBlock>
    <p>Ожидается <code>Python 3.10.12</code>. Все следующие команды выполняйте в этой среде. В новом терминале снова вводите <code>conda activate mlagents</code> и переходите в <code>rl-course</code>. Все файлы Python сохраняйте в эту папку. Если файл попал в «Загрузки», перенесите его в <code>rl-course</code> и проверьте расширение <code>.py</code>.</p>
  </> },
  { id: "pytorch", label: "2. Установить Python-пакеты", content: <>
    <p>Сначала установите PyTorch для своей платформы:</p>
    <Tabs defaultValue="cpu">
      <TabsList className="h-auto max-w-full flex-wrap"><TabsTrigger value="cpu">Windows / Linux: CPU</TabsTrigger><TabsTrigger value="mac">macOS</TabsTrigger><TabsTrigger value="cuda">NVIDIA — по желанию</TabsTrigger></TabsList>
      <TabsContent value="cpu"><CyberCodeBlock language="pseudo" filename="Терминал">{`python -m pip install torch==2.2.1 --index-url https://download.pytorch.org/whl/cpu`}</CyberCodeBlock></TabsContent>
      <TabsContent value="mac"><CyberCodeBlock language="pseudo" filename="Терминал">{`python -m pip install torch==2.2.1`}</CyberCodeBlock></TabsContent>
      <TabsContent value="cuda"><p>Для NVIDIA с совместимым драйвером можно использовать CUDA-сборку. Остальные уроки работают и на CPU.</p><CyberCodeBlock language="pseudo" filename="Терминал">{`python -m pip install torch==2.2.1 --index-url https://download.pytorch.org/whl/cu121`}</CyberCodeBlock></TabsContent>
    </Tabs>
    <p>Скачайте <a href="/novice-requirements.txt" download className="text-primary underline">novice-requirements.txt</a> в папку <code>rl-course</code>. В ней выполните команды для остальных пакетов.</p>
    <CyberCodeBlock language="pseudo" filename="Терминал">{`python -m pip install -r novice-requirements.txt
python -m pip check`}</CyberCodeBlock>
    <p>Последняя команда должна вывести <code>No broken requirements found</code>. Python и NumPy не обновляйте отдельно: их версии согласованы с ML-Agents.</p>
  </> },
  { id: "python-check", label: "Проверка Python", content: <>
    <p>Скачайте файл в <code>rl-course</code>, затем в этой папке выполните <code>python check_setup.py</code>. Сначала посмотрите путь к интерпретатору. В нём должно быть имя вашей среды.</p>
    <LessonCode code={checkSetup} filename="check_setup.py" />
    <p>Сверьте версии с файлом зависимостей. В строке CartPole должны появиться форма <code>(4,)</code> и два действия, ниже — тензор из четырёх чисел. Так проверяем, что наблюдение среды можно передать в PyTorch. <code>CUDA False</code> на CPU ожидаемо.</p>
  </> },
  { id: "unity", label: "3. Подготовить Unity для проекта", content: <>
    <p>На Windows установите <a href="https://docs.unity.com/en-us/hub/install-hub-win-mac" target="_blank" rel="noopener noreferrer" className="text-primary underline">Unity Hub</a> и <a href="https://unity.com/releases/editor/whats-new/6000.5.4f1" target="_blank" rel="noopener noreferrer" className="text-primary underline">редактор 6000.5.4f1</a> с поддержкой сборки Windows. Скрипт лаборатории ищет редактор в <code>C:/Program Files/Unity/Hub/Editor/6000.5.4f1/Editor</code>. Если версия отсутствует в списке Hub, откройте <a className="text-primary underline" target="_blank" rel="noopener noreferrer" href="https://unity.com/releases/editor/archive">архив Unity</a>.</p>
    <p>Проверьте Git и <a className="text-primary underline" target="_blank" rel="noopener noreferrer" href="https://git-lfs.com/">Git LFS</a>. Установите мост между Python и Unity из Release 23. Команды выполняйте по одной в Anaconda Prompt из <code>rl-course</code>.</p>
    <CyberCodeBlock language="pseudo" filename="Anaconda Prompt">{`git --version
git lfs version
python -m pip install "git+https://github.com/Unity-Technologies/ml-agents.git@release_23_tag#subdirectory=ml-agents-envs" "git+https://github.com/Unity-Technologies/ml-agents.git@release_23_tag#subdirectory=ml-agents" "protobuf==3.20.3" "tensorboard==2.20.0"`}</CyberCodeBlock>
    <p>Скачайте лабораторию в отдельную папку. Зафиксированный коммит позволяет всем работать с одной сценой и одинаковыми настройками. Сообщение <code>detached HEAD</code> ожидаемо.</p>
    <CyberCodeBlock language="pseudo" filename="Anaconda Prompt">{`git clone --no-checkout ${LAB_REPO}.git
cd unity-ml-agents-lab
git lfs install --local
git checkout ${NOVICE_LAB_REF}
git lfs pull
python -m pip install -e python
python -m pip check
python scripts/train.py --help
cd ..`}</CyberCodeBlock>
    <p>В Unity Hub выберите <strong>Add project from disk</strong> и откройте <code>unity-ml-agents-lab/unity/MLAgentsLab</code>. Дождитесь импорта, выполните <strong>Tools → RL → Configure Project</strong>. ML-Agents уже подключён в проекте, вручную добавлять второй пакет не нужно.</p>
    <p>В окне Project откройте <code>Assets/Envs/E04_BallBalance/Scenes/E04_BallBalance.unity</code>. Найдите у платформы компонент Behavior Parameters и запишите число непрерывных действий. Убедитесь, что в Console нет красных ошибок. Закройте редактор без изменения сцены. Выполните <code>python check_setup.py --unity</code> из <code>rl-course</code>.</p>
  </> },
  { id: "vscode", label: "По желанию · VS Code", content: <>
    <p>В VS Code установите расширения <strong>Python</strong> и <strong>Jupyter</strong>. Откройте рабочую папку; через <strong>Python: Select Interpreter</strong> выберите среду <code>mlagents</code>. В ноутбуке выберите ту же среду через <strong>Select Kernel</strong>.</p>
    <p>Если среда не появляется в списке ядер:</p>
    <CyberCodeBlock language="pseudo" filename="Терминал">{`python -m ipykernel install --user --name mlagents --display-name "Python (mlagents)"`}</CyberCodeBlock>
  </> },
  { id: "verify", label: "Задание: проверить установку", content: <>
    <p><strong>Для уроков 1.3–1.7</strong> проверьте успешный шаг CartPole, версии пакетов и вывод <code>pip check</code>. В следующем занятии расчёт и график строятся из той же папки.</p>
    <p><strong>Для проекта</strong> дополнительно нужны вывод <code>Компоненты E04 найдены</code>, справка <code>train.py</code> и открытая без ошибок сцена с двумя непрерывными действиями. Обучением будет управлять скрипт лаборатории на PyTorch.</p>
    <details><summary className="cursor-pointer text-foreground">Если проверка не прошла</summary><ul className="mt-3">
      <li><code>ModuleNotFoundError</code>: проверьте <code>conda activate mlagents</code> и выбранный интерпретатор.</li>
      <li>Неверный Python: пересоздайте среду с 3.10.12.</li>
      <li>Файл не найден. Проверьте текущую папку командой <code>dir</code> в Windows или <code>ls</code> в macOS/Linux. Внутри <code>rl-course</code> должны лежать <code>check_setup.py</code> и файл зависимостей.</li>
      <li>Ошибка компиляции Unity: проверьте версию редактора и дождитесь импорта пакетов исходного проекта.</li>
    </ul></details>
    <p className="text-sm">Источники версий: <a className="text-primary underline" href="https://github.com/Unity-Technologies/ml-agents/blob/release_23_tag/ml-agents/setup.py" target="_blank" rel="noopener noreferrer">ML-Agents Release 23</a> и <a className="text-primary underline" href={`${LAB_REPO}/tree/${NOVICE_LAB_REF}`} target="_blank" rel="noopener noreferrer">зафиксированная лаборатория</a>.</p>
  </> },
];
export const QUIZ_QUESTIONS: NoviceQuestions = [
  { question: "Какую версию Python используем в среде курса?", options: ["3.10.12", "Любую последнюю", "Только 3.12"], correctIndex: 0, explanation: "Release 23 ограничивает Python сверху версией 3.10.12. Выберите эту версию в терминале и ядре ноутбука." },
  { question: "Является ли CUDA: False ошибкой на CPU?", options: ["Да, нужна видеокарта", "Это означает, что Gymnasium не установлен", "Нет"], correctIndex: 2, explanation: "Расчёты уроков выполняются на CPU. Флаг сообщает о доступности вычислений на совместимой видеокарте." },
  { question: "Что проверяет python -m pip check?", options: ["Физику Unity", "Совместимость установленных зависимостей", "Результат обучения"], correctIndex: 1, explanation: "pip check сверяет требования пакетов. Для проверки обмена с Unity понадобится короткий запуск E04." },
];
