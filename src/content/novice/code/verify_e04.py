"""Проверка проекта E04. Запускайте из корня unity-ml-agents-lab."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

ENV = "E04_BallBalance"
RESULTS = Path("results") / ENV
MODEL = Path("unity/MLAgentsLab/Assets/Envs") / ENV / "Models" / f"{ENV}_ppo.onnx"
CONFIG = f"configs/{ENV}__ppo.yaml"


def read_json(path):
    if not path.is_file():
        raise ValueError(f"Нет {path}. Проверьте рабочую папку и завершение прогона.")
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    if not isinstance(data, dict):
        raise ValueError(f"Неверный формат {path}")
    return data


def reward(value, source):
    if type(value) not in (int, float) or not -1 <= value <= 100.01:
        raise ValueError(f"{source} — некорректная награда E04")
    if value < 80:
        raise ValueError(f"{source} — средняя награда {value:.4f} ниже 80")
    return value


def inspect_run(run):
    info = read_json(run / "env_info.json")
    if info["quick"] is not False or info["total_steps"] != 100000:
        raise ValueError("Нужен полный прогон на 100 000 шагов без --quick.")
    if (info["behavior_name"].split("?")[0] != ENV or info["num_envs"] != 8
            or info["obs_shapes"] != [[8]] or info["continuous_size"] != 2
            or info["discrete_branches"] != []):
        raise ValueError("Сверьте сцену E04, восемь арен, наблюдения и действия.")
    metrics = read_json(run / "metrics.json")
    if metrics["seed"] != info["seed"] or metrics["missing_required_tags"]:
        raise ValueError("Проверьте seed и наличие всех метрик в этом прогоне.")
    step, final, _ = metrics["eval_history"][-1]
    if step != info["total_steps"] or metrics["last_values"]["Eval/Mean Reward"] != final:
        raise ValueError("Нет согласованной финальной оценки на шаге 100 000.")
    score = reward(final, "Python")
    policy = (run / "onnx" / "policy.onnx").read_bytes()
    if not policy or policy != MODEL.read_bytes():
        raise ValueError("ONNX в Unity отличается от экспорта прогона. Проверьте выбор модели.")
    return score


def inspect_unity(data, score):
    if data["timed_out"] is not False or data["requested"] != 20 or data["episodes"] != 20:
        raise ValueError("Нужна завершённая проверка всех 20 эпизодов.")
    value = reward(data["mean_reward"], "Unity")
    if value / score < 0.8:
        raise ValueError("Unity сохранила меньше 80% результата Python.")
    return value


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--inspect", action="store_true", help="Только сверка прогона и ONNX")
    args = parser.parse_args()
    runs = sorted(p for p in (RESULTS / "ppo").glob("*_seed*") if p.is_dir())
    if not runs:
        raise ValueError("В results/E04_BallBalance/ppo нет прогонов. Откройте корень лаборатории.")
    run = runs[-1]  # Имена каталогов начинаются с даты и времени.
    print("Последний прогон", run)
    score = inspect_run(run)
    print(f"Python {score:.4f}. Файлы ONNX совпадают.", flush=True)
    if args.inspect:
        print("Сверка завершена. Оценка Unity ещё не запускалась.")
        return

    # Штатный скрипт заново собирает сцену, удаляет старый JSON и ждёт новый.
    subprocess.run([sys.executable, "scripts/check_inference.py", "--config", CONFIG,
                    "--python-reward", str(score), "--episodes", "20"], check=True)
    inference = read_json(RESULTS / "inference_check.json")
    unity = inspect_unity(inference, score)
    report = {"run": run.name, "python_reward": score, "unity_reward": unity,
              "ratio": unity / score, "inference": inference}
    path = run / "e04_report.json"
    path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Проверка проекта пройдена. Unity {unity:.4f}, отношение {unity / score:.3f}.")
    print("Отчёт", path)


if __name__ == "__main__":
    try:
        main()
    except subprocess.CalledProcessError:
        sys.exit("Unity не прошла проверку. Изучите вывод и логи сборки и запуска.")
    except (OSError, KeyError, IndexError, TypeError, AttributeError, ValueError) as error:
        sys.exit(f"Проверка остановлена. Проверьте данные последнего прогона. {error}")
