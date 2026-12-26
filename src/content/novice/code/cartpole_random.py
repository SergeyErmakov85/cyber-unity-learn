"""Урок 1.5. Базовая линия CartPole и отдельный режим просмотра."""
import argparse
import gymnasium as gym
import numpy as np

TEST_SEEDS = np.arange(20000, 20100)


def measure(watch=False):
    env = gym.make("CartPole-v1", render_mode="human" if watch else None)
    env.action_space.seed(42)
    returns = []
    try:
        for seed in (TEST_SEEDS[:1] if watch else TEST_SEEDS):
            observation, _ = env.reset(seed=int(seed))
            if not returns:
                print("Первое наблюдение", observation)
            total = 0.0
            while True:
                action = env.action_space.sample()
                observation, reward, terminated, truncated, _ = env.step(action)
                total += reward
                if terminated or truncated:
                    break
            returns.append(total)
    finally:
        env.close()
    return np.asarray(returns)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--watch", action="store_true", help="Один эпизод без записи")
    args = parser.parse_args()
    scores = measure(args.watch)
    print(f"Случайный агент, {len(scores)} эп.  {scores.mean():.1f} ± {scores.std():.1f}")
    if not args.watch:
        np.savez("cartpole_random.npz", seeds=TEST_SEEDS, returns=scores)
