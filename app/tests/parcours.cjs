const { chromium } = require("playwright-core"),
  assert = require("assert");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", timeout: 9000 });
  try {
    for (const width of [375, 768, 1440]) {
      const p = await browser.newPage({
        viewport: { width, height: 850 },
        reducedMotion: width === 768 ? "reduce" : "no-preference",
      });
      p.setDefaultTimeout(15000);
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("requestfailed", (r) => {
        if (
          !r.url().endsWith(".mp4") ||
          r.failure().errorText !== "net::ERR_ABORTED"
        )
          errors.push([r.url(), r.failure()]);
      });
      p.on("console", (m) => {
        if (m.type() === "error") console.log(m.text().slice(0, 140));
      });
      await p.goto(process.argv[2] || "http://127.0.0.1:3187");
      await p.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          [...document.querySelectorAll(".photo img")].map((i) => {
            i.loading = "eager";
            return i.decode();
          }),
        );
      });
      assert(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth &&
            document.fonts.check('16px "Instrument Sans"'),
        ),
      );
      if (width !== 768)
        await p.waitForFunction(
          () => document.querySelector("video").currentTime > 0,
        );
      if (width === 768)
        assert(await p.locator("video").evaluate((v) => v.paused));
      await p.locator(".mots [data-demande]").click();
      await p.click("form button");
      await p.waitForSelector("[aria-invalid=true]");
      assert.equal(await p.locator("[aria-invalid=true]").count(), 5);
      await p.fill("#arrivee", "2032-01-01");
      for (const [n, total] of [
        [1, 18500],
        [2, 30500],
        [5, 71000],
        [6, null],
        [7, 87500],
        [29, 351500],
        [30, null],
      ]) {
        await p.fill("#depart", "2032-01-" + String(n + 1).padStart(2, "0"));
        const value = (await p.innerText(".estimation")).replace(/\s/g, "");
        assert(
          total
            ? value.includes(total + "XPF")
            : !value.includes("XPF") && value.includes("Contactez"),
          value,
        );
      }
      await p.fill("#depart", "2032-01-01");
      assert.equal(await p.textContent(".estimation"), "");
      for (const [k, v] of Object.entries({
        arrivee: "2032-01-02",
        depart: "2032-01-01",
        voyageurs: "7",
        nom: "Test",
        courriel: "test@example.org",
        telephone: "+689 00 00 00 00",
      }))
        await p.fill("#" + k, v);
      await p.click("form button");
      assert.equal(await p.locator("[aria-invalid=true]").count(), 2);
      await p.keyboard.press("Escape");
      await p.locator(".mots [data-demande]").click();
      assert.equal(await p.inputValue("#nom"), "Test");
      await p.fill("#depart", "2032-01-05");
      await p.fill("#voyageurs", "2");
      await p.click("form button");
      await p.waitForSelector('.recu a[href^="sms:"]');
      const email = new URL(
        await p.getAttribute('.recu a[href^="mailto:"]', "href"),
      );
      assert.equal(email.pathname, "kimitetemaruarii@gmail.com");
      assert.equal(
        email.searchParams.get("body"),
        await p.inputValue(".recu textarea"),
      );
      assert(
        (await p.inputValue(".recu textarea")).includes("test@example.org"),
      );
      assert(
        await p.evaluate(() => {
          const el = document.querySelector("#demande");
          return el.scrollWidth <= el.clientWidth;
        }),
      );
      await p.click("[data-modifier]");
      await p.click(".fermer");
      await p.locator(".photo").first().click();
      await p.keyboard.press("ArrowRight");
      await p.click("[data-fermer]");
      assert.deepEqual(errors, []);
      console.log(width, "OK");
      await p.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
