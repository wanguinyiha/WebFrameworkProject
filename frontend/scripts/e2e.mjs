// ---------------------------------------------------------------------------
// End-to-end browser test (Playwright).
// Starts the Express API and the built frontend, then walks through the
// whole application: login, dashboard, charts, search, edit, validation,
// dark mode. Reports PASS/FAIL for every step.
//   Run with:  npm run e2e
// ---------------------------------------------------------------------------
import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.join(__dirname, "..");
const backendRoot = path.join(frontendRoot, "..", "backend");

const BACKEND_PORT = 3001;
const PREVIEW_PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PREVIEW_PORT}`;

let failures = 0;
const check = (name, condition, detail = "") => {
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}${detail ? ` -> ${detail}` : ""}`);
  if (!condition) failures++;
};

function start(name, command, args, cwd) {
  const child = spawn(command, args, { cwd, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.on("data", () => {});
  child.stderr.on("data", (chunk) => {
    const text = chunk.toString();
    if (text.trim() && !text.includes("DEP_WEBPACK")) console.error(`[${name}] ${text.trim()}`);
  });
  return child;
}

async function waitFor(url, timeout = 30000) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // not up yet
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  return false;
}

const children = [];
const consoleErrors = [];

async function run() {
  children.push(start("backend", process.execPath, ["server.js"], backendRoot));
  children.push(
    start(
      "preview",
      process.execPath,
      [path.join(frontendRoot, "node_modules", "vite", "bin", "vite.js"), "preview", "--host", "127.0.0.1", "--port", String(PREVIEW_PORT), "--strictPort"],
      frontendRoot
    )
  );

  const backendUp = await waitFor(`http://127.0.0.1:${BACKEND_PORT}/api/health`);
  const frontendUp = await waitFor(BASE_URL);
  check("Backend started", backendUp);
  check("Frontend preview started", frontendUp);
  if (!backendUp || !frontendUp) return finish();

  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(String(error)));

  try {
    // ---- Home ---------------------------------------------------------
    await page.goto(BASE_URL, { waitUntil: "networkidle" });
    check("Home page renders hero", (await page.locator(".hero-title").count()) === 1);
    check("Navigation links present", (await page.locator(".nav-links a").count()) >= 3);

    // ---- Public events (data from MongoDB) ---------------------------
    await page.goto(`${BASE_URL}/events`, { waitUntil: "networkidle" });
    const eventCards = await page.locator(".event-card").count();
    check("Events page shows records from MongoDB", eventCards > 0, `${eventCards} cards`);

    await page.fill("#search-input", "Tech");
    await page.waitForTimeout(900);
    const filteredCards = await page.locator(".event-card").count();
    check("Search filters the events list", filteredCards > 0 && filteredCards <= eventCards, `${filteredCards} cards`);

    // ---- Protected route redirects ------------------------------------
    await page.goto(`${BASE_URL}/dashboard`, { waitUntil: "networkidle" });
    check("Unauthenticated /dashboard redirects to login", page.url().includes("/login"), page.url());

    // ---- Login --------------------------------------------------------
    await page.fill("#email", "demo@campus.edu");
    await page.fill("#password", "password123");
    await page.click("button[type=submit]");
    await page.waitForURL("**/dashboard", { timeout: 15000 });
    check("Login navigates to the dashboard", true);

    await page.waitForSelector(".stat-card");
    check("Summary cards rendered", (await page.locator(".stat-card").count()) === 4);
    check(
      "Charts rendered (Recharts)",
      (await page.locator(".chart-card svg.recharts-surface").count()) >= 2
    );

    // ---- Dark mode ----------------------------------------------------
    await page.click("button[title='Toggle dark mode']");
    const theme = await page.getAttribute("html", "data-theme");
    check("Dark mode toggles the theme", theme === "dark");
    await page.click("button[title='Toggle dark mode']");

    // ---- Registrations tab: list, search, sort ------------------------
    await page.locator(".dashboard-tab", { hasText: "Registrations" }).click();
    await page.waitForSelector(".data-table tbody tr");
    const rowsBefore = await page.locator(".data-table tbody tr").count();
    check("Registrations table lists records", rowsBefore > 0, `${rowsBefore} rows`);

    await page.fill("#search-input", "zzz-no-match-zzz");
    await page.waitForTimeout(900);
    const emptyState = await page.locator(".status-box").innerText().catch(() => "");
    check("Search with no matches shows an empty state", emptyState.toLowerCase().includes("no registrations"));
    await page.fill("#search-input", "");
    await page.waitForTimeout(900);

    await page.locator("th.sortable", { hasText: "Name" }).click();
    await page.waitForTimeout(900);
    const firstNames = await page.locator(".data-table tbody tr td:first-child strong").allInnerTexts();
    const sorted = [...firstNames].sort((a, b) => a.localeCompare(b));
    check("Column sorting reorders the table", firstNames.join("|") === sorted.join("|"));

    // ---- Validation on the new record form ----------------------------
    await page.locator("button", { hasText: "New registration" }).click();
    await page.locator("button[type=submit]", { hasText: "Submit registration" }).click();
    const fieldErrors = await page.locator(".form-input-error").count();
    const createState = await page.evaluate(() => ({
      forms: document.querySelectorAll("form.registration-form").length,
      fullNameInputs: [...document.querySelectorAll('input[name="fullName"]')].map((el) => el.value),
      errors: [...document.querySelectorAll(".form-input-error")].map((el) => el.textContent),
    }));
    check("Empty form shows inline validation errors", fieldErrors >= 3, JSON.stringify(createState));

    // ---- Edit a record -------------------------------------------------
    await page.locator(".data-table tbody tr").first().locator("button", { hasText: "Edit" }).click();
    await page.waitForSelector(".modal");
    check("Edit modal opens", true);

    const nameBefore = await page.inputValue('.modal input[name="fullName"]');
    await page.fill('.modal input[name="fullName"]', `${nameBefore} (edited)`);
    await page.locator(".modal button", { hasText: "Save changes" }).click();

    const savedToast = await page
      .waitForSelector(".toast-success", { timeout: 15000 })
      .then(() => true)
      .catch(() => false);
    check("Edited record saves and shows a success toast", savedToast);

    const editedVisible = await page
      .waitForSelector(".data-table:has-text('(edited)')", { timeout: 15000 })
      .then(() => true)
      .catch(() => false);
    const namesAfter = await page.locator(".data-table tbody tr td:first-child strong").allInnerTexts();
    check(
      "Table reflects the saved change",
      editedVisible,
      `expected "(edited)" in first page, saw: ${namesAfter.slice(0, 5).join(", ")}`
    );

    // ---- Events tab ----------------------------------------------------
    await page.locator(".dashboard-tab", { hasText: "Events" }).click();
    await page.waitForSelector(".events-grid .event-card");
    const managedEvents = await page.locator(".events-grid .event-card").count();
    check("Events tab lists events with manage controls", managedEvents > 0, `${managedEvents} events`);

    await page.locator("button", { hasText: "New event" }).click();
    await page.waitForSelector(".modal");
    await page.locator(".modal button", { hasText: "Create event" }).click();
    const eventErrors = await page.locator(".modal .form-input-error").count();
    check("Event form validates before submitting", eventErrors >= 3, `${eventErrors} errors`);

    // ---- Logout --------------------------------------------------------
    await page.keyboard.press("Escape");
    await page.locator("button", { hasText: "Logout" }).click();
    await page.waitForSelector("a[href='/login']", { timeout: 10000 });
    check("Logout returns the visitor to the login link", true);
  } catch (err) {
    check("Browser test flow completed", false, err.message);
  } finally {
    await browser.close();
  }

  const realErrors = consoleErrors.filter((text) => !text.includes("favicon"));
  check("No browser console errors", realErrors.length === 0, realErrors.slice(0, 3).join(" | "));

  finish();
}

function finish() {
  for (const child of children) {
    try {
      child.kill();
    } catch {
      // already gone
    }
  }
  console.log(failures === 0 ? "\nAll browser checks passed." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

run().catch((error) => {
  console.error("E2E crashed:", error);
  finish();
});
