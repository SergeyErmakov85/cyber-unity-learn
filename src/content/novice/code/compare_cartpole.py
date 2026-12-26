"""Сравнение двух политик только на одинаковых 100 стартах."""
from pathlib import Path
import numpy as np
import matplotlib.pyplot as plt


def read_scores(name):
    path = Path(f"cartpole_{name}.npz")
    if not path.is_file():
        raise SystemExit(f"Нет {path}. Запустите примеры 1.5 и 1.6 в одной папке.")
    with np.load(path) as data:
        rewards = data["returns"]
        if not np.array_equal(data["seeds"], np.arange(20000, 20100)):
            raise SystemExit(f"{path} содержит другой набор начальных состояний.")
        if rewards.shape != (100,) or not np.all((rewards >= 1) & (rewards <= 500)):
            raise SystemExit(f"Проверьте число эпизодов и награды в {path}.")
        return rewards


random_scores = read_scores("random")
dqn_scores = read_scores("dqn")
difference = dqn_scores - random_scores
print(f"Средний выигрыш DQN за эпизод {difference.mean():+.2f}")
print(f"Побед DQN на одинаковых стартах {np.sum(difference > 0)}/100")
fig, ax = plt.subplots(figsize=(6, 4))
means = [random_scores.mean(), dqn_scores.mean()]
bars = ax.bar(["Случайные действия", "DQN"], means, color=["steelblue", "seagreen"])
ax.bar_label(bars, fmt="%.1f", padding=4)
ax.set(ylim=(0, 550), ylabel="Средняя награда за 100 эпизодов")
fig.tight_layout()
fig.savefig("cartpole_comparison.png")
plt.show()
