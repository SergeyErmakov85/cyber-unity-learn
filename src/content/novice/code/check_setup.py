"""Урок 1.2. Базовая проверка и дополнительная проверка для проекта."""
import argparse
from importlib.metadata import version
from pathlib import Path
import sys


def check_packages():
    import gymnasium as gym
    import numpy as np
    import torch
    import matplotlib.pyplot as plt

    print(sys.executable, sys.version.split()[0])
    for name in ("numpy", "gymnasium", "matplotlib", "torch"):
        print(name, version(name))
    print("CUDA", torch.cuda.is_available())
    env = gym.make("CartPole-v1")
    try:
        obs, _ = env.reset(seed=42)
        print("Наблюдение", obs.shape, "действий", env.action_space.n)
        if obs.shape != (4,) or env.action_space.n != 2:
            sys.exit("Проверьте имя среды и версию Gymnasium.")
        tensor = torch.from_numpy(np.asarray(obs))
        print("Тензор из наблюдения", tensor)
        env.step(0)
    finally:
        env.close()
        plt.close("all")


def check_project():
    import mlagents_envs
    import onnx
    import onnxruntime
    import labrl
    from torch.utils.tensorboard import SummaryWriter

    for name in ("mlagents-envs", "labrl", "onnx", "onnxruntime", "tensorboard"):
        print(name, version(name))
    project = Path("unity-ml-agents-lab")
    for path in ("configs/E04_BallBalance__ppo.yaml", "scripts/train.py",
                 "scripts/build_env.py", "scripts/check_inference.py",
                 "unity/MLAgentsLab/Assets/Envs/E04_BallBalance/Scenes/E04_BallBalance.unity"):
        if not (project / path).is_file():
            sys.exit(f"Не найден {path}. Запускайте из rl-course и проверьте версию лаборатории.")
    editor = Path("C:/Program Files/Unity/Hub/Editor/6000.5.4f1/Editor/Unity.exe")
    if not editor.is_file():
        sys.exit(f"Скрипт сборки ожидает редактор по пути {editor}")
    print("Компоненты E04 найдены. Сборка и запуск проверяются в проекте.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--unity", action="store_true")
    options = parser.parse_args()
    check_packages()
    if options.unity:
        check_project()
