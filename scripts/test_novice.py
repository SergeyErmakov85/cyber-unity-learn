"""Локальные проверки примеров. Запуск из корня сайта в среде урока 1.2."""
import importlib.util
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
CODE = ROOT / "src/content/novice/code"
os.environ["MPLBACKEND"] = "Agg"
os.environ["PYTHONUTF8"] = "1"


def module(name):
    spec = importlib.util.spec_from_file_location(name, CODE / f"{name}.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class E04Test(unittest.TestCase):
    def setUp(self):
        self.check = module("verify_e04")
        work = TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.addCleanup(os.chdir, Path.cwd())
        os.chdir(work.name)
        self.run_dir = self.check.RESULTS / "ppo/20261226-103000_seed0"
        (self.run_dir / "onnx").mkdir(parents=True)
        self.check.MODEL.parent.mkdir(parents=True)
        for path in (self.run_dir / "onnx/policy.onnx", self.check.MODEL):
            path.write_bytes(b"test-policy")
        self.info = dict(behavior_name="E04_BallBalance?team=0", obs_shapes=[[8]],
                         continuous_size=2, discrete_branches=[], num_envs=8,
                         seed=0, quick=False, total_steps=100000)
        self.metrics = dict(seed=0, missing_required_tags=[],
                            eval_history=[[20000, 97, 1], [100000, 89.5, 0.85]],
                            last_values={"Eval/Mean Reward": 89.5})
        self.unity = dict(episodes=20, requested=20, mean_reward=85, timed_out=False)
        self.write_run()

    def write_run(self):
        for name, obj in (("env_info", self.info), ("metrics", self.metrics)):
            (self.run_dir / f"{name}.json").write_text(json.dumps(obj), encoding="utf-8")

    def test_full_run(self):
        def fake_check(cmd, check):
            self.assertTrue(check)
            self.assertEqual(cmd, [sys.executable, "scripts/check_inference.py", "--config",
                                   "configs/E04_BallBalance__ppo.yaml", "--python-reward",
                                   "89.5", "--episodes", "20"])
            path = self.check.RESULTS / "inference_check.json"
            path.write_text(json.dumps(self.unity), encoding="utf-8")

        with patch.object(sys, "argv", ["verify_e04.py"]), patch.object(subprocess, "run", fake_check):
            self.check.main()
        report = json.loads((self.run_dir / "e04_report.json").read_text(encoding="utf-8"))
        self.assertAlmostEqual(report["ratio"], 85 / 89.5)

    def test_quick_or_incomplete(self):
        for changes in (dict(quick=True), dict(total_steps=10000), dict(continuous_size=1),
                        dict(obs_shapes=[[4]]), dict(num_envs=1), dict(seed=1)):
            with self.subTest(changes=changes), patch.dict(self.info, changes):
                self.write_run()
                with self.assertRaises(ValueError):
                    self.check.inspect_run(self.run_dir)

    def test_low_python_and_mismatched_onnx(self):
        with self.assertRaises(ValueError):
            self.check.reward(79.9, "Python")
        self.check.MODEL.write_bytes(b"other")
        with self.assertRaises(ValueError):
            self.check.inspect_run(self.run_dir)

    def test_last_eval_required(self):
        self.metrics["eval_history"].pop()
        self.write_run()
        with self.assertRaises(ValueError):
            self.check.inspect_run(self.run_dir)

    def test_inference_limits(self):
        for changes in (dict(mean_reward=79.9), dict(episodes=19), dict(timed_out=True),
                        dict(mean_reward=float("nan")), dict(mean_reward=101)):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                self.check.inspect_unity({**self.unity, **changes}, 90)
        self.assertEqual(self.check.inspect_unity({**self.unity, "mean_reward": 80}, 100), 80)


class CourseTest(unittest.TestCase):
    def test_exercises(self):
        import numpy as np
        with TemporaryDirectory() as work:
            before = Path.cwd()
            try:
                os.chdir(work)
                notebook = json.loads((ROOT / "public/RoomBot_MDP_Lesson_1.3.ipynb").read_text(encoding="utf-8"))
                ns = {"__name__": "__main__"}
                for cell in notebook["cells"]:
                    if cell["cell_type"] == "code":
                        exec(compile("".join(cell["source"]), cell["id"], "exec"), ns)
                self.assertGreater(ns["V"][(0, 0)], ns["random_V"][(0, 0)])
                self.assertAlmostEqual(ns["V"][(0, 0)], ns["V_pi"][(0, 0)], places=6)
                room = module("room_bot")
                room.SLIP = 0.5
                v = room.value_iteration()[0][(0, 0)]
                print("SLIP=0.5, V*", v)
                self.assertLess(v, ns["V"][(0, 0)])

                def example(name, *args):
                    return subprocess.run([sys.executable, str(CODE / f"{name}.py"), *args],
                                          check=True, stdout=subprocess.PIPE).stdout.decode("utf-8")

                example("check_setup")
                example("q_learning_frozen_lake", "--episodes", "100")
                self.assertIn("Успехов: 100/100", example("q_learning_frozen_lake"))
                for count in (100, 2000):
                    self.assertEqual(np.load(f"frozen_lake_q_{count}.npy").shape, (16, 4))
                example("bandits")
                self.assertEqual(len(Path("bandits.csv").read_text(encoding="utf-8-sig").splitlines()), 16)
                example("cartpole_random")
                example("dqn_cartpole", "--episodes", "2")
                example("compare_cartpole")
                self.assertTrue(Path("cartpole_comparison.png").is_file())
            finally:
                os.chdir(before)


if __name__ == "__main__":
    unittest.main()
