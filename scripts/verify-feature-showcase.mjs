import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";

const base = process.env.BASE_URL || "http://localhost:3040";
const output = process.env.SHOWCASE_QA_DIR || ".qa/feature-showcase";
await mkdir(output, { recursive: true });
const browser = await chromium.launch(
  process.env.PLAYWRIGHT_CHANNEL
    ? { channel: process.env.PLAYWRIGHT_CHANNEL }
    : {},
);
const ids = ["take", "feedback", "next"];
const videos = [
  "para-your-take-live.mp4",
  "para-teachers-note-live.mp4",
  "para-next-try-live.mp4",
];
const storyTrack = ".ed-story-track";
const stage = ".ed-story-stage";
const active = ".ed-story-chapter[data-active=true]";
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const errors = [];

async function chapterAt(page, index) {
  await page.locator(storyTrack).evaluate((rail, chapter) => {
    const panel = rail.firstElementChild;
    const sticky = parseFloat(getComputedStyle(panel).top);
    const travel = rail.offsetHeight - panel.offsetHeight;
    scrollTo({
      top:
        scrollY +
        rail.getBoundingClientRect().top -
        sticky +
        travel * ((chapter + 0.45) / 3),
      behavior: "instant",
    });
  }, index);
  await page.waitForFunction(
    ({ active, demo }) =>
      document.querySelector(active)?.dataset.chapter === demo,
    {
      active,
      demo: ids[index],
    },
  );
}

const context = await browser.newContext();
await context
  .newPage()
  .then(async (page) => {
    page.on("pageerror", (error) => errors.push(error.message));
    try {
      for (const [lang, path] of [
        ["en", "/"],
        ["vi", "/vi"],
      ]) {
        for (const [width, height] of [
          [390, 844],
          [1440, 900],
          [2560, 1080],
        ]) {
          const mobile = width < 960;
          const key = `${lang}-${width}x${height}`;
          await page.setViewportSize({ width, height });
          await page.emulateMedia({ reducedMotion: "no-preference" });
          assert.equal((await page.goto(base + path)).status(), 200);
          await page.evaluate(() => document.fonts.ready);
          assert.equal(await page.locator("html").getAttribute("lang"), lang);
          assert.equal(await page.locator("h1").count(), 1);
          assert.equal(await page.locator("#how-it-works").count(), 1);
          assert.equal(
            await page.locator(".para-feature, .ed-hero-art").count(),
            0,
          );
          assert.equal(await page.locator(".ed-story-chapter").count(), 3);
          assert.equal(
            await page.locator("main .ed-button").first().getAttribute("href"),
            "https://paramuzic.com",
          );
          assert.equal(
            await page.locator("#waitlist .ed-button").getAttribute("href"),
            "https://paramuzic.com",
          );
          assert.equal(
            await page.locator(".ed-nav-story").getAttribute("href"),
            "#how-it-works",
          );
          assert.equal(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            true,
          );
          assert.equal(await page.locator(".ed-story video[src]").count(), 0);
          assert.deepEqual(
            await page
              .locator(".ed-story video")
              .evaluateAll((elements) =>
                elements.map((video) => video.dataset.src.split("/").at(-1)),
              ),
            videos,
          );

          const cta = page.locator(".ed-opening .ed-button");
          const resting = await cta.boundingBox();
          await page.screenshot({ path: `${output}/${key}-opening.png` });
          if (width === 1440) {
            assert(
              (await page.locator(stage).boundingBox()).y < height,
              "the showcase should peek into the first viewport",
            );
            await page.locator(`${storyTrack}[data-pinned]`).waitFor();
            const glow = page.locator(".ed-opening-glow");
            for (const [x, y] of [
              [165, 170],
              [1080, 340],
            ]) {
              await page.mouse.move(x, y);
              await page.waitForFunction(
                ([x, y]) => {
                  const node = document.querySelector(
                    ".ed-opening-glow[data-active]",
                  );
                  if (!node) return false;
                  const bounds = node.getBoundingClientRect();
                  return (
                    Math.abs(bounds.x + bounds.width / 2 - x) < 1 &&
                    Math.abs(bounds.y + bounds.height / 2 - y) < 1
                  );
                },
                [x, y],
              );
            }
            await page.waitForFunction(
              () =>
                getComputedStyle(document.querySelector(".ed-opening-glow"))
                  .opacity === "1",
            );
            await page.screenshot({ path: `${output}/${key}-coral-hover.png` });
            assert.equal(
              await glow.evaluate(
                (node) => getComputedStyle(node).pointerEvents,
              ),
              "none",
            );
            await page.mouse.move(120, 25);
            await page.waitForFunction(
              () => !document.querySelector(".ed-opening-glow[data-active]"),
            );
            const [firstEnding, alternateEnding] =
              lang === "en"
                ? ["between lessons.", "from one take to the next."]
                : ["giữa các buổi học.", "qua từng bản thu."];
            await page.waitForFunction((original) => {
              const typed = document.querySelector(
                '.ed-title-typed[data-phrase-active="true"][data-caret="typing"]',
              );
              const count = Number(typed?.getAttribute("data-visible"));
              return (
                typed?.textContent === original &&
                count > 0 &&
                count < original.length
              );
            }, firstEnding);
            assert.deepEqual(
              await cta.boundingBox(),
              resting,
              "the CTA should stay fixed while the text is erased",
            );
            await page.screenshot({ path: `${output}/${key}-typing.png` });
            const finished =
              '.ed-title-typed[data-phrase-active="true"][data-caret="blink"]';
            await page.waitForFunction(
              ({ ending, selector }) =>
                document.querySelector(selector)?.textContent === ending,
              { ending: alternateEnding, selector: finished },
            );
            assert.deepEqual(
              await cta.boundingBox(),
              resting,
              "the CTA should stay fixed after the new text is typed",
            );
            await page.waitForFunction(
              ({ ending, selector }) =>
                document.querySelector(selector)?.textContent === ending,
              { ending: firstEnding, selector: finished },
            );
            const caret = page.locator(`${finished} [data-cursor]`);
            assert.equal(
              await caret.evaluate(
                (node) => getComputedStyle(node, "::after").animationName,
              ),
              "ed-caret-blink",
            );
            await page.waitForFunction(
              (selector) =>
                getComputedStyle(document.querySelector(selector), "::after")
                  .opacity === "0",
              `${finished} [data-cursor]`,
            );
            await page.waitForFunction(
              (selector) =>
                getComputedStyle(document.querySelector(selector), "::after")
                  .opacity === "1",
              `${finished} [data-cursor]`,
            );
            await page.screenshot({ path: `${output}/${key}-caret.png` });
            assert.deepEqual(
              await cta.boundingBox(),
              resting,
              "the opening should return to the first phrase",
            );
            await page.waitForFunction(
              ({ ending, selector }) =>
                document.querySelector(selector)?.textContent === ending,
              { ending: alternateEnding, selector: finished },
            );
            const stop = page.locator(".ed-headline-control");
            await stop.focus();
            await page.keyboard.press("Enter");
            await page
              .locator(
                '.ed-title-typed[data-phrase-active="true"][data-caret="rest"]',
              )
              .waitFor();
            await stop.blur();
            assert.deepEqual(
              await cta.boundingBox(),
              resting,
              "the CTA should stay fixed across repeated cycles",
            );
          }

          if (mobile) {
            assert.equal(
              await page.locator(storyTrack).getAttribute("data-pinned"),
              null,
            );
            for (const id of ids) {
              const article = page.locator(`[data-chapter=${id}]`);
              await article.evaluate((element) =>
                scrollTo({
                  top: scrollY + element.getBoundingClientRect().top - 84,
                  behavior: "instant",
                }),
              );
              assert.equal(await article.locator("h2").isVisible(), true);
              assert.equal(
                await article.locator("video").getAttribute("src"),
                null,
              );
              await page.screenshot({ path: `${output}/${key}-${id}.png` });
            }
          } else {
            await page.locator(`${storyTrack}[data-pinned]`).waitFor();
            if (width === 1440) {
              await page.locator(storyTrack).evaluate((element) =>
                scrollTo({
                  top:
                    scrollY +
                    element.getBoundingClientRect().top -
                    innerHeight * 0.22,
                  behavior: "instant",
                }),
              );
              await page.waitForFunction(() => {
                const expansion = Number(
                  document
                    .querySelector(".ed-story-stage")
                    .style.getPropertyValue("--ed-expand"),
                );
                return expansion > 0.1 && expansion < 0.9;
              });
              await page.screenshot({ path: `${output}/${key}-expanding.png` });
            }
            let stageY;
            for (const [index, id] of ids.entries()) {
              await chapterAt(page, index);
              await page.locator(`${stage}[data-fullscreen]`).waitFor();
              const video = page.locator(`#demo-${id}`);
              await page.waitForFunction((id) => {
                const video = document.getElementById(`demo-${id}`);
                return video.readyState >= 2 && !video.paused;
              }, id);
              assert.equal(
                await page
                  .locator(".ed-story video")
                  .evaluateAll(
                    (videos) => videos.filter((video) => !video.paused).length,
                  ),
                1,
              );
              assert.equal(
                await page.locator(stage).getAttribute("data-fullscreen"),
                "",
              );
              assert.equal(
                await page
                  .locator(stage)
                  .evaluate((node) =>
                    Number(node.style.getPropertyValue("--ed-expand")),
                  ),
                1,
              );
              const stageBox = await page.locator(stage).boundingBox();
              assert.equal(
                stageBox.width,
                await page.evaluate(() => document.documentElement.clientWidth),
              );
              assert.equal(stageBox.height, height);
              if (index === 0) stageY = stageBox.y;
              else
                assert(
                  Math.abs(
                    (await page.locator(stage).boundingBox()).y - stageY,
                  ) < 2,
                  "the stage should remain pinned",
                );
              await video.evaluate((node) => {
                node.currentTime = 5.6;
              });
              await page.waitForFunction((id) => {
                const video = document.getElementById(`demo-${id}`);
                return !video.seeking && video.currentTime >= 5.5;
              }, id);
              await page.waitForFunction(
                (id) =>
                  Number(
                    getComputedStyle(
                      document.querySelector(`[data-chapter="${id}"] .ed-demo`),
                    ).opacity,
                  ) >= 0.99,
                id,
              );
              await page.screenshot({ path: `${output}/${key}-${id}.png` });
            }
            const pause = page.locator(
              ".ed-stage-controls .ed-demo-controls button",
            );
            assert.equal(
              (await pause.boundingBox()).width,
              1,
              "the desktop player control should stay out of sight before keyboard focus",
            );
            await pause.focus();
            await page.keyboard.press("Enter");
            await page.waitForFunction(
              () => document.querySelector("#demo-next").paused,
            );
            await chapterAt(page, 1);
            await chapterAt(page, 2);
            assert.equal(
              await page
                .locator("#demo-next")
                .evaluate((video) => video.paused),
              true,
              "manual pause persists after reversing and returning",
            );
            const first = page.locator(".ed-stage-progress button").first();
            await first.focus();
            await page.keyboard.press("Enter");
            await page.waitForFunction(
              () =>
                document.querySelector(".ed-story-chapter[data-active=true]")
                  .dataset.chapter === "take",
            );
            assert.equal(await first.getAttribute("aria-current"), "step");
            await page.locator(".ed-belief").evaluate((element) =>
              scrollTo({
                top: scrollY + element.getBoundingClientRect().top - 90,
                behavior: "instant",
              }),
            );
            await page.waitForFunction(() =>
              [...document.querySelectorAll(".ed-story video")].every(
                (video) => video.paused,
              ),
            );
            assert(
              (await page.locator(stage).boundingBox()).y < stageY - 100,
              "the stage should release before the belief",
            );
          }
          console.log(`PASS ${key} opening, layout, chapters and links`);
        }
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(base + path);
        assert.equal(
          await page.locator(storyTrack).getAttribute("data-pinned"),
          null,
        );
        assert.equal(
          await page
            .locator('.ed-title-typed[data-phrase-active="true"]')
            .getAttribute("data-caret"),
          "rest",
        );
        assert.equal(
          await page.locator(".ed-opening-hover").isVisible(),
          false,
        );
        const feedback = page.locator("[data-chapter=feedback]");
        await feedback.scrollIntoViewIfNeeded();
        assert.equal(await feedback.locator("video").getAttribute("src"), null);
        await feedback.locator("button").focus();
        await page.keyboard.press("Enter");
        await page.waitForFunction(
          () => !document.querySelector("#demo-feedback").paused,
        );
        assert.equal(
          await feedback.locator("video").evaluate((video) => video.controls),
          true,
        );
        assert.equal(await feedback.locator("button").count(), 0);
        await feedback.locator("video").focus();
        await page.keyboard.press("Space");
        await page.waitForFunction(
          () => document.querySelector("#demo-feedback").paused,
        );
        const { violations } = await new AxeBuilder({ page })
          .withTags(tags)
          .analyze();
        assert.deepEqual(
          violations.map(({ id, nodes }) => ({
            id,
            elements: nodes.map((node) => node.target),
          })),
          [],
        );
        console.log(`PASS ${lang} reduced motion, keyboard playback and axe`);
      }
      await page.goto(base);
      await page.locator(".ed-nav-story").click();
      await page.waitForURL("**/#how-it-works");
      await page.locator(".ed-language").click();
      await page.waitForURL("**/vi#how-it-works");
      console.log("PASS story anchor and locale switch");
    } finally {
      await page.close();
    }
  })
  .finally(() => browser.close());
assert.deepEqual(errors, []);
