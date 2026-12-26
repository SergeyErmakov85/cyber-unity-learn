import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// Используем изолированный контекст штатного обхода (без внешних запросов).
export async function checkNovice(context, base) {
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await page.goto(base + "/courses");
    const links = page.locator("#level-1 a[href^='/courses/']");
    await links.first().waitFor();
    const paths = await links.evaluateAll(nodes => nodes.map(node => node.pathname));
    assert.equal(new Set(paths).size, 8, "Ожидаются семь уроков и один проект");
    assert.equal(paths.at(-1), "/courses/project-1");
    let questions = 0;
    const examples = new Set();
    for (const [index, path] of paths.entries()) {
      await page.goto(base + path);
      const note = page.locator("#experiment-note");
      await note.waitFor();
      assert.match(await page.locator("#intro").innerText(), new RegExp(`Занятие ${index + 1} из 8`));
      assert.equal(await page.locator("#quiz").count(), 1);
      for (const width of [1440, 1280, 820, 390]) {
        await page.setViewportSize({ width, height: 900 });
        const overflow = await page.evaluate(() =>
          document.documentElement.scrollWidth - document.documentElement.clientWidth);
        const sidebar = await page.locator('aside[aria-label="Содержание урока"]').boundingBox();
        if (sidebar) {
          assert.ok(sidebar.x + sidebar.width <= width, `Оглавление выходит за край, ${path}, ${width}px`);
          const article = await page.locator("article").first().boundingBox();
          assert.ok(sidebar.x >= article.x + article.width, `Оглавление закрывает текст, ${path}`);
        }
        assert.ok(overflow <= 1, `${path}, ширина ${width}, выход за край на ${overflow}px`);
      }
      if (index === 0) {
        const field = page.getByRole("group", { name: /Поле робота/ });
        await field.focus();
        for (const dir of ["ArrowLeft", ...Array(4).fill("ArrowUp"), ...Array(4).fill("ArrowRight")])
          await page.keyboard.press(dir);
        assert.match(await field.innerText(), /Итог: 3 за 8 шагов/);
        await field.getByRole("button", { name: "Сбросить поле" }).click();
        for (const key of ["Вправо", "Вверх", "Вверх", "Влево", "Вверх", "Вверх", ...Array(4).fill("Вправо")])
          await field.getByRole("button", { name: key, exact: true }).click();
        assert.match(await field.innerText(), /Итог: 1 за 10 шагов/);
      }
      for (const link of await page.locator("article a[download$='.py']").all()) {
        const name = await link.getAttribute("download");
        const url = await link.getAttribute("href");
        assert.equal(decodeURIComponent(url.slice(url.indexOf(",") + 1)).replaceAll("\r\n", "\n"),
          (await readFile("src/content/novice/code/" + name, "utf8")).replaceAll("\r\n", "\n"), name);
        examples.add(name);
      }
      await note.fill(`Опыт №${index + 1}`);
      const quiz = page.locator("#quiz");
      await quiz.locator("button[aria-expanded]").click();
      const answers = quiz.locator("button[aria-pressed]");
      const count = await answers.count();
      assert.ok(count >= 9 && count % 3 === 0, path);
      for (let i = 0; i < count; i += 3) await answers.nth(i).click();
      await quiz.getByRole("button", { name: "Проверить ответы" }).click();
      assert.equal(await quiz.getByText("Пояснение:", { exact: true }).count(), count / 3);
      const result = (await quiz.getByRole("status").innerText()).match(/Результат: (\d+)\/(\d+)/);
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("rl_platform_progress")));
      assert.equal(saved.completedQuizzes[path], Math.round(100 * Number(result[1]) / Number(result[2])));
      questions += count / 3;
      if (index === paths.length - 1) {
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        const project = page.getByRole("button", { name: "Я проверил модель в Unity" });
        await project.waitFor();
        const pendingState = await page.evaluate(() => JSON.parse(localStorage.getItem("rl_platform_progress")));
        assert.ok(!pendingState.completedProjects.includes(path) && !pendingState.completedLessons.includes(path));
        const pending = page.waitForEvent("download");
        await page.getByRole("button", { name: /Скачать журнал/ }).click();
        const download = await pending;
        const report = await readFile(await download.path(), "utf8");
        for (let step = 1; step <= paths.length; step++) assert.ok(report.includes(`Опыт №${step}`));
        await project.click();
        await page.reload();
        await page.getByRole("button", { name: "Проект выполнен" }).waitFor();
        assert.equal(await note.inputValue(), "Опыт №8");
        const after = await page.evaluate(() => JSON.parse(localStorage.getItem("rl_platform_progress")));
        assert.ok(after.completedProjects.includes(path) && !after.completedLessons.includes(path));
      }
    }
    assert.equal(examples.size, 8);
    assert.deepEqual(errors, []);
    console.log(`Начальный раздел: ${paths.length} страниц, 4 ширины, вопросов — ${questions}, ${examples.size} Python-файлов, маршруты, журнал и сдача проекта.`);
  } finally {
    await page.close();
  }
}
